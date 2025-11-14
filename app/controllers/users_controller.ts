import type { HttpContext } from '@adonisjs/core/http'
import { createUserValidator } from '../../validators/user.js'
import User from '#models/user'

export default class UsersController {
    async store({ request, response, auth }: HttpContext) {
        try {
            const data = request.all()
            const payload = await createUserValidator.validate(data)

            const authUser = auth.user
            if (!authUser) {
                return response.unauthorized({ message: 'Usuário não autenticado' })
            }

            const userExist = await User.findBy('email', data.email)
            if (userExist) {
                return response.status(400).json({ message: 'Usuário já existe' })
            }

            const user = await User.create({ ...payload, profileType: payload.profile_type })

            return response.status(201).json(user)
        } catch (error) {
            console.log(error)
            return response.status(500).json({ message: 'Erro ao criar usuário', error })
        }
    }
}