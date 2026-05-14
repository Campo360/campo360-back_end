import type { HttpContext } from '@adonisjs/core/http'
import { CoopService } from '#services/coop_service'

export default class CoopsController {
  async store({ request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    try {
      const payload = {
        name: request.input('name'),
        birdsQuantity: Number(request.input('birdsQuantity')),
        status: request.input('status'),
      }

      const coop = await CoopService.create(user.id, payload)

      return response.created(coop)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async index({ request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    const payload = {
      status: request.input('status'),
      search: request.input('search'),
      page: Number(request.input('page', 1)),
      limit: Number(request.input('limit', 10)),
    }

    const coops = await CoopService.list(user.id, payload)

    return response.ok(coops)
  }

  async show({ params, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    const coopId = Number(params.id)

    const coop = await CoopService.findById(user.id, coopId)

    return response.ok(coop)
  }

  async update({ params, request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    try {
      const payload = {
        name: request.input('name'),
        birdsQuantity:
          request.input('birdsQuantity') !== undefined
            ? Number(request.input('birdsQuantity'))
            : undefined,
        status: request.input('status'),
      }

      const coopId = Number(params.id)

      const coop = await CoopService.update(user.id, coopId, payload)

      return response.ok(coop)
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
}