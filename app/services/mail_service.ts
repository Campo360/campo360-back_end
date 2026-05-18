import mail from '@adonisjs/mail/services/main'
import env from '#start/env'

export class MailService {
  async sendPasswordReset(toEmail: string, userName: string | null, resetToken: string) {
    const appUrl = env.get('APP_URL')
    const resetLink = `${appUrl}/reset-password?token=${resetToken}`
    const from = env.get('SMTP_FROM')
    const displayName = this.escapeHtml(userName || 'usuário')
    const safeResetLink = this.escapeHtml(resetLink)

    await mail.send((message) => {
      message
        .to(toEmail)
        .from(from)
        .subject('Redefinição de senha — Campo360')
        .html(this.buildResetHtml(displayName, safeResetLink))
    })
  }

  private escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (char) => {
      const entities: Record<string, string> = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      }

      return entities[char]
    })
  }

  private buildResetHtml(name: string, resetLink: string): string {
    return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Redefinição de senha</title>
</head>
<body style="margin:0;padding:0;background:#F4F1E8;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F4F1E8;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="background:#FFFFFF;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

          <!-- Header -->
          <tr>
            <td style="background:#1E5631;padding:32px 40px;text-align:center;">
              <p style="margin:0;font-size:26px;font-weight:800;color:#FFFFFF;letter-spacing:-0.5px;">
                🌱 Campo360
              </p>
              <p style="margin:8px 0 0;font-size:13px;color:rgba(255,255,255,0.7);">
                Sistema de gestão rural
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px 40px 32px;">
              <p style="margin:0 0 8px;font-size:22px;font-weight:700;color:#1C1C13;">
                Olá, ${name}!
              </p>
              <p style="margin:0 0 24px;font-size:15px;color:#414941;line-height:1.6;">
                Recebemos uma solicitação para redefinir a senha da sua conta Campo360.
                Clique no botão abaixo para criar uma nova senha.
              </p>

              <!-- CTA Button -->
              <table cellpadding="0" cellspacing="0" style="margin:0 0 24px;">
                <tr>
                  <td style="background:#1E5631;border-radius:30px;padding:0;">
                    <a href="${resetLink}"
                       style="display:inline-block;padding:14px 32px;font-size:15px;font-weight:700;color:#FFFFFF;text-decoration:none;border-radius:30px;">
                      Redefinir minha senha
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 8px;font-size:13px;color:#6F7A6B;line-height:1.6;">
                Se o botão não funcionar, copie e cole este link no seu navegador:
              </p>
              <p style="margin:0 0 24px;font-size:12px;color:#1E5631;word-break:break-all;">
                ${resetLink}
              </p>

              <!-- Warning -->
              <table cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td style="background:#FFF8E7;border-left:4px solid #F59E0B;border-radius:0 8px 8px 0;padding:14px 16px;">
                    <p style="margin:0;font-size:13px;color:#92400E;line-height:1.5;">
                      ⚠️ Este link expira em <strong>10 minutos</strong>.
                      Se você não solicitou a redefinição, ignore este e-mail — sua senha permanece a mesma.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#F4F1E8;padding:24px 40px;text-align:center;border-top:1px solid #E5E3D4;">
              <p style="margin:0;font-size:11px;color:#6F7A6B;text-transform:uppercase;letter-spacing:1px;">
                © 2026 Campo360 Tecnologias Agrícolas S.A.
              </p>
              <p style="margin:6px 0 0;font-size:11px;color:#9CA89A;">
                Você está recebendo este e-mail porque solicitou a redefinição de senha.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `.trim()
  }
}

export default new MailService()
