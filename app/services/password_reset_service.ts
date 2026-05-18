import crypto from 'node:crypto'
import env from '#start/env'
import User from '#models/user'
import mailService from '#services/mail_service'

export class PasswordResetService {
  public static async resetPassword(token: string, newPassword: string): Promise<void> {
    const result = this.verifyToken(token)
    if (!result) throw new Error('TOKEN_INVALID_OR_EXPIRED')

    const user = await User.findByOrFail('email', result.email)
    user.password = newPassword
    await user.save()
  }

  public static async forgotPassword(email: string): Promise<void> {
    const user = await User.findBy('email', email.toLowerCase())

    // Saída silenciosa — não revela se o e-mail existe
    if (!user) return

    const token = this.generateToken(user.email)
    await mailService.sendPasswordReset(user.email, user.fullName, token)
  }

  public static verifyToken(token: string): { email: string } | null {
    try {
      if (!/^[A-Za-z0-9_-]+$/.test(token)) return null

      const decoded = Buffer.from(token, 'base64url').toString()
      const lastColon = decoded.lastIndexOf(':')
      const midColon = decoded.lastIndexOf(':', lastColon - 1)

      if (lastColon <= 0 || midColon <= 0 || midColon >= lastColon) return null

      const payload = decoded.slice(0, lastColon)
      const sig = decoded.slice(lastColon + 1)
      const expiresAt = Number(decoded.slice(midColon + 1, lastColon))
      const email = decoded.slice(0, midColon)

      const expectedSig = crypto
        .createHmac('sha256', env.get('APP_KEY'))
        .update(payload)
        .digest('hex')

      if (!Number.isFinite(expiresAt)) return null
      if (!this.signaturesMatch(sig, expectedSig)) return null
      if (Date.now() > expiresAt) return null

      return { email }
    } catch {
      return null
    }
  }

  private static generateToken(email: string): string {
    const expiresAt = Date.now() + 10 * 60 * 1000 // 10 minutos
    const payload = `${email}:${expiresAt}`
    const sig = crypto
      .createHmac('sha256', env.get('APP_KEY'))
      .update(payload)
      .digest('hex')
    return Buffer.from(`${payload}:${sig}`).toString('base64url')
  }

  private static signaturesMatch(sig: string, expectedSig: string): boolean {
    const sigBuffer = Buffer.from(sig, 'hex')
    const expectedSigBuffer = Buffer.from(expectedSig, 'hex')

    if (sigBuffer.length !== expectedSigBuffer.length) return false

    return crypto.timingSafeEqual(sigBuffer, expectedSigBuffer)
  }
}
