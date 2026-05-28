import type { HttpContext } from '@adonisjs/core/http'
import { CoopService } from '#services/coop_service'
import { ResourceImageService } from '#services/resource_image_service'
import { createCoopValidator, updateCoopValidator } from '../../validators/coop.js'
import { imageUploadValidator } from '../../validators/image.js'

export default class CoopsController {
  async store({ request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    try {
      const data = {
        name: request.input('name'),
        birdsQuantity: Number(request.input('birdsQuantity')),
        status: request.input('status'),
      }

      const payload = await createCoopValidator.validate(data)

      const coop = await CoopService.create(user.id, payload)

      return response.created(await ResourceImageService.serializeImageResource(coop))
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async index({ request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    const filters = {
      status: request.input('status'),
      search: request.input('search'),
      page: Number(request.input('page', 1)),
      limit: Number(request.input('limit', 10)),
    }

    const coops = await CoopService.list(user.id, filters)

    return response.ok(await ResourceImageService.serializeImagePaginator(coops))
  }

  async show({ params, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    const coopId = Number(params.id)

    const coop = await CoopService.findById(user.id, coopId)

    return response.ok(await ResourceImageService.serializeImageResource(coop))
  }

  async update({ params, request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    try {
      const data = {
        name: request.input('name'),
        birdsQuantity:
          request.input('birdsQuantity') !== undefined
            ? Number(request.input('birdsQuantity'))
            : undefined,
        status: request.input('status'),
      }

      const payload = await updateCoopValidator.validate(data)

      const coopId = Number(params.id)

      const coop = await CoopService.update(user.id, coopId, payload)

      return response.ok(await ResourceImageService.serializeImageResource(coop))
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async destroy({ params, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    const coopId = Number(params.id)

    const coop = await CoopService.delete(user.id, coopId)

    return response.ok(coop)
  }

  async uploadImage({ request, params, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()
    const { image } = await imageUploadValidator.validate({ image: request.file('image') })

    try {
      const coop = await ResourceImageService.uploadCoopImage(user.id, Number(params.id), image)

      return response.ok(coop)
    } catch (error: any) {
      if (error.message === 'INVALID_IMAGE_TYPE') {
        return response.badRequest({ message: 'Imagem deve ser JPEG, PNG ou WEBP' })
      }

      return response.internalServerError({ message: 'Erro ao enviar imagem do galinheiro' })
    }
  }

  async removeImage({ params, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()
    const coop = await ResourceImageService.removeCoopImage(user.id, Number(params.id))

    return response.ok(coop)
  }
}
