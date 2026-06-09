import type { HttpContext } from '@adonisjs/core/http'
import { createUserValidator, updateUserValidator } from '../../validators/user.js'
import { imageUploadValidator } from '../../validators/image.js'
import { ResourceImageService } from '#services/resource_image_service'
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
        profileType: payload.profile_type,
      })

      return response.created(await ResourceImageService.serializeUser(user))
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
      await ResourceImageService.deleteSafely(user.profileImagePath)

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
      const { password, profile_type, full_name, email, ...rest } = payload

      user.merge({
        ...rest,
        fullName: full_name,
        email: email.toLowerCase(),
        profileType: profile_type,
      })

      if (password) {
        user.password = password
      }

      await user.save()

      return response.ok(await ResourceImageService.serializeUser(user))
    } catch (error) {
      console.log(error)
      return response.status(400).json({ message: 'Erro ao atualizar o usuário', error })
    }
  }

  async updateLocation({ request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()
    const { city, state, latitude, longitude } = request.only(['city', 'state', 'latitude', 'longitude'])

    if (!city || !state) {
      return response.badRequest({ message: 'Cidade e estado são obrigatórios' })
    }

    user.merge({
      city: city.trim(),
      state: state.trim().toUpperCase(),
      latitude: latitude ?? null,
      longitude: longitude ?? null,
    })
    await user.save()

    return response.ok({
      city: user.city,
      state: user.state,
      latitude: user.latitude,
      longitude: user.longitude,
    })
  }

  async show({ response, params }: HttpContext) {
    try {
      const user = await User.findOrFail(params.id)

      return response.ok(await ResourceImageService.serializeUser(user))
    } catch (error) {
      return response.status(404).json({ message: 'Usuário não encontrado', error })
    }
  }

  async uploadProfileImage({ request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()
    const { image } = await imageUploadValidator.validate({ image: request.file('image') })

    try {
      const updatedUser = await ResourceImageService.uploadUserProfileImage(user, image)

      return response.ok(updatedUser)
    } catch (error: any) {
      if (error.message === 'INVALID_IMAGE_TYPE') {
        return response.badRequest({ message: 'Imagem deve ser JPEG, PNG ou WEBP' })
      }

      return response.internalServerError({ message: 'Erro ao enviar foto de perfil' })
    }
  }

  async removeProfileImage({ response, auth }: HttpContext) {
    const user = auth.getUserOrFail()
    const updatedUser = await ResourceImageService.removeUserProfileImage(user)

    return response.ok(updatedUser)
  }
}
