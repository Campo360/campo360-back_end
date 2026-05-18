import type { HttpContext } from '@adonisjs/core/http'
import { createUserValidator, updateUserValidator } from '../../validators/user.js'
import User from '#models/user'

export default class UsersController {
    async store({ request, response }: HttpContext) {
        try {
            const data = request.all()
            const payload = await createUserValidator.validate(data)

            const userExist = await User.findBy('email', data.email)
            
            if (userExist) {
                return response.status(400).json({ message: 'Usuário já existe' })
            }

            const user = await User.create({ 
                ...payload, 
                email: payload.email.toLowerCase(),
                profileType: payload.profile_type 
            })

            return response.created(user)
        } catch (error) {
            console.log(error)
            return response.internalServerError({ message: 'Erro ao criar usuário', error })
        }
    }

    async destroy({ params, response, auth }: HttpContext) {
        try {
            const authUser = auth.user
            
            if (!authUser) {
                return response.unauthorized({ message: 'Usuário não autenticado' })
            }

            const user = await User.findOrFail(params.id)
            await user.delete()

            return response.ok({ message: `Usuário ${user.fullName} excluído com sucesso` })
        } catch (error) {
            console.log(error)
            return response.internalServerError({ message: 'Erro ao deletar usuário', error })
        }
    }

    async update({ request, response, params, auth }: HttpContext) {
        const userAuth = auth.user

        if (!userAuth) {
            return response.unauthorized({ message: 'Usuário não autenticado' })
        }

        // if (userAuth.id == params.id) {
        //     return response.abort({ message: 'Você não tem permissão para alterar o seu usuário' })
        // }

        const user = await User.findOrFail(params.id)

        try {
            const payload = await updateUserValidator.validate(request.all())

            user.merge({ ...payload, profileType: payload.profile_type })

            await user.save()

            return response.ok(user)
        } catch (error) {
            console.log(error)
            return response.status(400).json({ message: 'Erro ao atualizar o usuário', error })
        }
    }

    async updateLocation({ request, response, auth }: HttpContext) {
        const user = auth.getUserOrFail()
        const { city, state } = request.only(['city', 'state'])

        if (!city || !state) {
            return response.badRequest({ message: 'Cidade e estado são obrigatórios' })
        }

        user.merge({ city: city.trim(), state: state.trim().toUpperCase() })
        await user.save()

        return response.ok({ city: user.city, state: user.state })
    }

    async show({ response, params }: HttpContext) {
        try {
            const user = await User.findOrFail(params.id)

            return response.ok({
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                profileType: user.profileType
            })
        } catch (error) {
            return response.status(404).json({ message: 'Usuário não encontrado', error })
        }
    }
}