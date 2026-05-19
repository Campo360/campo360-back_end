import crypto from 'node:crypto'
import { test } from '@japa/runner'
import mail from '@adonisjs/mail/services/main'
import env from '#start/env'
import User from '#models/user'
import { UserFactory } from '#database/factories/index'
import { migrateTestDatabase, useGlobalTransaction } from '#tests/helpers/database'
import { createAuthToken } from '#tests/helpers/auth'

function makeResetToken(email: string, expiresAt: number, appKey = env.get('APP_KEY')): string {
  const payload = `${email}:${expiresAt}`
  const sig = crypto.createHmac('sha256', appKey).update(payload).digest('hex')

  return Buffer.from(`${payload}:${sig}`).toString('base64url')
}

test.group('Auth and password reset HTTP', (group) => {
  group.setup(() => migrateTestDatabase())
  group.each.setup(() => useGlobalTransaction())

  test('requires authentication for protected routes', async ({ client }) => {
    const response = await client.get('/api/v1/cultures')

    response.assertUnauthorized()
  })

  test('logs out an authenticated user', async ({ client }) => {
    const user = await UserFactory.create()
    const token = await createAuthToken(user)

    const response = await client.post('/api/v1/logout').bearerToken(token)

    response.assertOk()
  })

  test('returns the same forgot password response for existing and missing emails', async ({
    assert,
    client,
    cleanup,
  }) => {
    const fakeMailer = mail.fake()
    cleanup(() => mail.restore())
    const user = await UserFactory.merge({ email: 'http-reset@example.com' }).create()

    const existingResponse = await client
      .post('/api/v1/forgot-password')
      .json({ email: user.email })
    const missingResponse = await client
      .post('/api/v1/forgot-password')
      .json({ email: 'missing@example.com' })

    existingResponse.assertOk()
    missingResponse.assertOk()
    assert.deepEqual(existingResponse.body(), missingResponse.body())
    assert.equal(fakeMailer.messages.sent().length, 1)
    fakeMailer.messages.sent()[0].assertTo(user.email)
  })

  test('resets password with a valid token', async ({ assert, client }) => {
    const user = await UserFactory.merge({
      email: 'http-valid-reset@example.com',
      password: 'OldPassword123456',
    }).create()
    const token = makeResetToken(user.email, Date.now() + 60_000)

    const response = await client
      .post('/api/v1/reset-password')
      .json({ token, password: 'NewPassword123456' })

    response.assertOk()

    const reloaded = await User.findByOrFail('email', user.email)
    assert.isTrue(await reloaded.verifyPassword('NewPassword123456'))
  })

  test('rejects reset password with an invalid token', async ({ client }) => {
    const response = await client
      .post('/api/v1/reset-password')
      .json({ token: 'invalid-token', password: 'NewPassword123456' })

    response.assertBadRequest()
  })
})
