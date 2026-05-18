import User from '#models/user'
import { PasswordResetService } from '#services/password_reset_service'
import limiter from '@adonisjs/limiter/services/main'
import type { HttpContext } from '@adonisjs/core/http'
import { healthCheckRedis } from '#start/health'

export default class AuthController {
    async login({ request, response, auth }: HttpContext) {
        const report = await healthCheckRedis.run()
        const redisStatus = report.checks[0].status

        let user = null

        try {
            const { email, password } = request.only(['email', 'password'])

            if (redisStatus == 'ok') {
                // Limiter para penalizar tentativas falhas
                const loginLimiter = limiter.use({
                    requests: 5,
                    duration: '1 min',
                    blockDuration: '20 mins'
                })

                const key = `login_${request.ip()}_${email.toLowerCase()}`

                const [error, verifiedUser] = await loginLimiter.penalize(key, () => {
                    return User.verifyCredentials(email.toLowerCase(), password)
                })

                if (error) {
                    return response.tooManyRequests({
                        message: 'Too many login attempts',
                        retryIn: error.response.availableIn
                    })
                }

                user = verifiedUser
            } else {
                // Verifica as credenciais diretamente caso o Redis esteja offline
                user = await User.verifyCredentials(email.toLowerCase(), password)
            }

            const token = await auth.use('api').createToken(user)

            return response.json({
                message: "Login successful",
                user: user,
                token
            })
        } catch (error: any) {
            console.log(error)
            if (error.code === 'E_INVALID_CREDENTIALS') {
                return response.badRequest({ message: 'Usuário ou senha inválidos' })
            }
            return response.status(500).json({
                message: 'An error occurred during login. Please try again later.',
                error: error.message || 'Internal Server Error'
            })
        }
    }

    async logout({ auth, response }: HttpContext) {
        await auth.use('api').invalidateToken()
        return response.json({ message: 'Logout successful' })
    }

    async resetPassword({ request, response }: HttpContext) {
        const { token, password } = request.only(['token', 'password'])

        if (!token || !password) {
            return response.badRequest({ message: 'Token e senha são obrigatórios.' })
        }

        try {
            await PasswordResetService.resetPassword(token, password)
            return response.ok({ message: 'Senha redefinida com sucesso.' })
        } catch {
            return response.badRequest({ message: 'Link inválido ou expirado.' })
        }
    }

    async forgotPassword({ request, response }: HttpContext) {
        const { email } = request.only(['email'])

        if (!email) {
            return response.badRequest({ message: 'E-mail é obrigatório.' })
        }

        await PasswordResetService.forgotPassword(email)

        return response.ok({ message: 'Se este e-mail estiver cadastrado, você receberá as instruções em breve.' })
    }
}