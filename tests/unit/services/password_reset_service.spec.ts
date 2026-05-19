import crypto from 'node:crypto'
import { test } from '@japa/runner'
import mail from '@adonisjs/mail/services/main'
import env from '#start/env'
import User from '#models/user'
import { PasswordResetService } from '#services/password_reset_service'
import { UserFactory } from '#database/factories/index'
import { migrateTestDatabase, useGlobalTransaction } from '#tests/helpers/database'

const VALID_PASSWORD = 'NewPassword123456'

function makeResetToken(email: string, expiresAt: number, appKey = env.get('APP_KEY')): string {
  const payload = `${email}:${expiresAt}`
  const sig = crypto.createHmac('sha256', appKey).update(payload).digest('hex')

  return Buffer.from(`${payload}:${sig}`).toString('base64url')
}

function extractResetToken(html: string): string {
  const match = html.match(/token=([A-Za-z0-9_-]+)/)

  if (!match) {
    throw new Error('RESET_TOKEN_NOT_FOUND_IN_EMAIL')
  }

  return match[1]
}

test.group('PasswordResetService.verifyToken', () => {
  test('returns email when reset token is valid', ({ assert }) => {
    const email = 'user@example.com'
    const token = makeResetToken(email, Date.now() + 60_000)

    const result = PasswordResetService.verifyToken(token)

    assert.deepEqual(result, { email })
  })

  test('returns null when reset token is expired', ({ assert }) => {
    const token = makeResetToken('user@example.com', Date.now() - 60_000)

    const result = PasswordResetService.verifyToken(token)

    assert.isNull(result)
  })

  test('returns null when reset token signature is invalid', ({ assert }) => {
    const token = makeResetToken(
      'user@example.com',
      Date.now() + 60_000,
      `${env.get('APP_KEY')}-wrong`
    )

    const result = PasswordResetService.verifyToken(token)

    assert.isNull(result)
  })

  test('returns null when reset token is malformed', ({ assert }) => {
    const token = Buffer.from('missing-token-parts').toString('base64url')

    const result = PasswordResetService.verifyToken(token)

    assert.isNull(result)
  })

  test('returns null when reset token is not valid base64url', ({ assert }) => {
    const result = PasswordResetService.verifyToken('not+a/base64url=token')

    assert.isNull(result)
  })

  test('validates reset token with HMAC SHA256 using APP_KEY', ({ assert }) => {
    const email = 'user@example.com'
    const expiresAt = Date.now() + 60_000
    const tokenWithAppKey = makeResetToken(email, expiresAt)
    const tokenWithOtherKey = makeResetToken(email, expiresAt, 'other-app-key')

    assert.deepEqual(PasswordResetService.verifyToken(tokenWithAppKey), { email })
    assert.isNull(PasswordResetService.verifyToken(tokenWithOtherKey))
  })
})

test.group('PasswordResetService.forgotPassword', (group) => {
  group.setup(() => migrateTestDatabase())
  group.each.setup(() => useGlobalTransaction())

  test('sends password reset email when user exists', async ({ assert, cleanup }) => {
    const fakeMailer = mail.fake()
    cleanup(() => mail.restore())
    const user = await UserFactory.merge({
      email: 'reset@example.com',
      fullName: 'Reset User',
    }).create()

    await PasswordResetService.forgotPassword(user.email)

    const messages = fakeMailer.messages.sent()
    assert.equal(messages.length, 1)
    messages[0].assertTo(user.email)
  })

  test('normalizes email to lowercase when looking up user', async ({ assert, cleanup }) => {
    const fakeMailer = mail.fake()
    cleanup(() => mail.restore())
    const user = await UserFactory.merge({
      email: 'lowercase@example.com',
    }).create()

    await PasswordResetService.forgotPassword('LOWERCASE@EXAMPLE.COM')

    const messages = fakeMailer.messages.sent()
    assert.equal(messages.length, 1)
    messages[0].assertTo(user.email)
  })

  test('does not throw when user does not exist', async ({ assert, cleanup }) => {
    const fakeMailer = mail.fake()
    cleanup(() => mail.restore())

    await PasswordResetService.forgotPassword('missing@example.com')

    assert.equal(fakeMailer.messages.sent().length, 0)
  })

  test('does not send password reset email when user does not exist', async ({
    assert,
    cleanup,
  }) => {
    const fakeMailer = mail.fake()
    cleanup(() => mail.restore())

    await PasswordResetService.forgotPassword('unknown@example.com')

    fakeMailer.messages.assertNoneSent()
    assert.equal(fakeMailer.messages.sent().length, 0)
  })

  test('sends a token that is valid for the user email', async ({ assert, cleanup }) => {
    const fakeMailer = mail.fake()
    cleanup(() => mail.restore())
    const user = await UserFactory.merge({
      email: 'token-owner@example.com',
    }).create()

    await PasswordResetService.forgotPassword(user.email)

    const html = String(fakeMailer.messages.sent()[0].nodeMailerMessage.html ?? '')
    const token = extractResetToken(html)

    assert.deepEqual(PasswordResetService.verifyToken(token), { email: user.email })
  })

  test('does not reveal whether an email exists', async ({ assert, cleanup }) => {
    const fakeMailer = mail.fake()
    cleanup(() => mail.restore())

    await PasswordResetService.forgotPassword('missing@example.com')

    assert.equal(fakeMailer.messages.sent().length, 0)
  })
})

test.group('PasswordResetService.resetPassword', (group) => {
  group.setup(() => migrateTestDatabase())
  group.each.setup(() => useGlobalTransaction())

  test('resets password when token is valid', async ({ assert }) => {
    const user = await UserFactory.merge({
      email: 'valid-reset@example.com',
      password: 'OldPassword123456',
    }).create()
    const token = makeResetToken(user.email, Date.now() + 60_000)

    await PasswordResetService.resetPassword(token, VALID_PASSWORD)
    await user.refresh()

    assert.isTrue(await user.verifyPassword(VALID_PASSWORD))
    assert.isFalse(await user.verifyPassword('OldPassword123456'))
  })

  test('throws when reset token is invalid', async ({ assert }) => {
    let error: Error | null = null

    try {
      await PasswordResetService.resetPassword('invalid-token', VALID_PASSWORD)
    } catch (caught) {
      error = caught as Error
    }

    assert.equal(error?.message, 'TOKEN_INVALID_OR_EXPIRED')
  })

  test('throws when reset token is expired', async ({ assert }) => {
    const token = makeResetToken('expired@example.com', Date.now() - 60_000)
    let error: Error | null = null

    try {
      await PasswordResetService.resetPassword(token, VALID_PASSWORD)
    } catch (caught) {
      error = caught as Error
    }

    assert.equal(error?.message, 'TOKEN_INVALID_OR_EXPIRED')
  })

  test('persists the new password on the user', async ({ assert }) => {
    const user = await UserFactory.merge({
      email: 'persisted-reset@example.com',
      password: 'OldPassword123456',
    }).create()
    const token = makeResetToken(user.email, Date.now() + 60_000)

    await PasswordResetService.resetPassword(token, VALID_PASSWORD)

    const reloaded = await User.findByOrFail('email', user.email)
    assert.isTrue(await reloaded.verifyPassword(VALID_PASSWORD))
  })

  test('does not reset password when reset token signature is invalid', async ({ assert }) => {
    const user = await UserFactory.merge({
      email: 'invalid-signature@example.com',
      password: 'OldPassword123456',
    }).create()
    const token = makeResetToken(user.email, Date.now() + 60_000, 'wrong-key')

    try {
      await PasswordResetService.resetPassword(token, VALID_PASSWORD)
    } catch {
      // Expected path for invalid tokens.
    }
    await user.refresh()

    assert.isTrue(await user.verifyPassword('OldPassword123456'))
    assert.isFalse(await user.verifyPassword(VALID_PASSWORD))
  })

  test('throws when reset token points to a missing user', async ({ assert }) => {
    const token = makeResetToken('missing-user@example.com', Date.now() + 60_000)
    let error: Error | null = null

    try {
      await PasswordResetService.resetPassword(token, VALID_PASSWORD)
    } catch (caught) {
      error = caught as Error
    }

    assert.exists(error)
    assert.notEqual(error?.message, 'TOKEN_INVALID_OR_EXPIRED')
  })
})
