import { test } from '@japa/runner'
import mail from '@adonisjs/mail/services/main'
import env from '#start/env'
import mailService from '#services/mail_service'

test.group('MailService.sendPasswordReset', () => {
  test('sends password reset email to the correct recipient', async ({ assert, cleanup }) => {
    const fakeMailer = mail.fake()
    cleanup(() => mail.restore())

    await mailService.sendPasswordReset('recipient@example.com', 'Recipient User', 'reset-token')

    const messages = fakeMailer.messages.sent()
    assert.equal(messages.length, 1)
    messages[0].assertTo('recipient@example.com')
  })

  test('uses SMTP_FROM as sender', async ({ cleanup }) => {
    const fakeMailer = mail.fake()
    cleanup(() => mail.restore())

    await mailService.sendPasswordReset('recipient@example.com', 'Recipient User', 'reset-token')

    fakeMailer.messages.sent()[0].assertFrom(env.get('SMTP_FROM'))
  })

  test('uses the password reset subject', async ({ cleanup }) => {
    const fakeMailer = mail.fake()
    cleanup(() => mail.restore())

    await mailService.sendPasswordReset('recipient@example.com', 'Recipient User', 'reset-token')

    fakeMailer.messages.sent()[0].assertSubject('Redefinição de senha — Campo360')
  })

  test('builds reset link using APP_URL and token', async ({ assert, cleanup }) => {
    const fakeMailer = mail.fake()
    cleanup(() => mail.restore())
    const token = 'token-123'
    const expectedLink = `${env.get('APP_URL')}/reset-password?token=${token}`

    await mailService.sendPasswordReset('recipient@example.com', 'Recipient User', token)

    const html = String(fakeMailer.messages.sent()[0].nodeMailerMessage.html ?? '')
    assert.include(html, expectedLink)
    assert.include(html, token)
  })

  test('uses usuario fallback when user name is null', async ({ assert, cleanup }) => {
    const fakeMailer = mail.fake()
    cleanup(() => mail.restore())

    await mailService.sendPasswordReset('recipient@example.com', null, 'reset-token')

    const html = String(fakeMailer.messages.sent()[0].nodeMailerMessage.html ?? '')
    assert.include(html, 'Olá, usuário!')
  })

  test('does not depend on real SMTP', async ({ assert, cleanup }) => {
    const fakeMailer = mail.fake()
    cleanup(() => mail.restore())

    await mailService.sendPasswordReset('recipient@example.com', 'Recipient User', 'reset-token')

    assert.equal(fakeMailer.messages.sent().length, 1)
  })

  test('includes only the essential reset email HTML content', async ({ assert, cleanup }) => {
    const fakeMailer = mail.fake()
    cleanup(() => mail.restore())
    const token = 'essential-token'
    const expectedLink = `${env.get('APP_URL')}/reset-password?token=${token}`

    await mailService.sendPasswordReset('recipient@example.com', 'Recipient User', token)

    const message = fakeMailer.messages.sent()[0]
    const html = String(message.nodeMailerMessage.html ?? '')

    message.assertTo('recipient@example.com')
    message.assertFrom(env.get('SMTP_FROM'))
    message.assertSubject('Redefinição de senha — Campo360')
    assert.include(html, 'Recipient User')
    assert.include(html, expectedLink)
    assert.include(html, token)
    assert.include(html, '10 minutos')
  })

  test('escapes user name before inserting it into reset email HTML', async ({
    assert,
    cleanup,
  }) => {
    const fakeMailer = mail.fake()
    cleanup(() => mail.restore())

    await mailService.sendPasswordReset(
      'recipient@example.com',
      '<script>alert(1)</script>',
      'reset-token'
    )

    const html = String(fakeMailer.messages.sent()[0].nodeMailerMessage.html ?? '')
    assert.include(html, '&lt;script&gt;alert(1)&lt;/script&gt;')
    assert.notInclude(html, '<script>alert(1)</script>')
  })
})
