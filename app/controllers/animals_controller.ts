import type { HttpContext } from '@adonisjs/core/http'
import { createAnimalValidator, updateAnimalValidator } from '../../validators/animal.js'
import { imageUploadValidator } from '../../validators/image.js'
import { AnimalService } from '#services/animal_service'
import { ResourceImageService } from '#services/resource_image_service'
import { DateTime } from 'luxon'

export default class AnimalsController {
  async store({ request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    try {
      const data = request.only([
        'identification', 'type', 'breed', 'birthDate', 'status',
        'entryDate', 'lot', 'notes',
      ])

      const payload = await createAnimalValidator.validate(data)

      const animal = await AnimalService.create(user.id, {
        ...payload,
        birthDate: DateTime.fromJSDate(payload.birthDate),
        entryDate: payload.entryDate ? DateTime.fromJSDate(payload.entryDate) : null,
      })

      return response.created(await ResourceImageService.serializeImageResource(animal))
    } catch (error: any) {
      if (error.message === 'ANIMAL_IDENTIFICATION_ALREADY_EXISTS') {
        return response.badRequest({ message: 'Animal já cadastrado' })
      }

      if (error.message === 'BIRTH_DATE_CANNOT_BE_FUTURE') {
        return response.badRequest({ message: 'Data de nascimento não pode ser futura' })
      }

      return response.internalServerError({ message: error.message ?? 'Erro ao cadastrar animal' })
    }
  }

  async slaughter({ params, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    try {
      const animal = await AnimalService.slaughter(params.id, user.id)
      return response.ok(await ResourceImageService.serializeImageResource(animal))
    } catch (error: any) {
      return response.internalServerError({ message: error.message ?? 'Erro ao registrar abate' })
    }
  }

  async destroy({ params, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    const animal = await AnimalService.delete(params.id, user.id)

    return response.ok({ message: `Animal ${animal.identification} excluído com sucesso` })
  }

  async update({ request, response, auth, params }: HttpContext) {
    const user = auth.getUserOrFail()

    const data = request.only([
      'identification', 'type', 'breed', 'birthDate', 'status',
      'entryDate', 'lot', 'notes',
    ])

    const payload = await updateAnimalValidator.validate(data)

    const animal = await AnimalService.update(params.id, user.id, {
      ...payload,
      birthDate: payload.birthDate ? DateTime.fromJSDate(payload.birthDate) : undefined,
      entryDate: payload.entryDate ? DateTime.fromJSDate(payload.entryDate) : undefined,
    })

    return response.ok(await ResourceImageService.serializeImageResource(animal))
  }

  async show({ params, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    const animal = await AnimalService.findById(params.id, user.id)

    return response.ok(await ResourceImageService.serializeImageResource(animal))
  }

  async index({ request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    const filters = {
      type: request.input('type'),
      status: request.input('status'),
      breed: request.input('breed'),
      search: request.input('search'),
      page: Number(request.input('page', 1)),
      limit: Number(request.input('limit', 10)),
    }

    const animals = await AnimalService.list(user.id, filters)

    return response.ok(await ResourceImageService.serializeImagePaginator(animals))
  }

  async uploadImage({ request, params, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    try {
      const file = request.file('image')
      const { image } = await imageUploadValidator.validate({ image: file })
      const animal = await ResourceImageService.uploadAnimalImage(user.id, Number(params.id), image)

      return response.ok(animal)
    } catch (error: any) {
      if (error.message === 'INVALID_IMAGE_TYPE') {
        return response.badRequest({ message: 'Imagem deve ser JPEG, PNG ou WEBP' })
      }

      return response.internalServerError({ message: error.message ?? 'Erro ao enviar imagem do animal' })
    }
  }

  async removeImage({ params, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()
    const animal = await ResourceImageService.removeAnimalImage(user.id, Number(params.id))

    return response.ok(animal)
  }
}
