import type { HttpContext } from '@adonisjs/core/http'
import { EggProductionService } from '#services/egg_production_service'
import {
  createEggProductionValidator,
  updateEggProductionValidator,
} from '../../validators/egg_production.js'

export default class EggProductionsController {
  async store({ request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    try {
      const data = {
        lot: request.input('lot'),
        productionDate: request.input('productionDate'),
        eggsQuantity: Number(request.input('eggsQuantity')),
        brokenEggs:
          request.input('brokenEggs') !== undefined
            ? Number(request.input('brokenEggs'))
            : undefined,
      }

      const payload = await createEggProductionValidator.validate(data)

      const production = await EggProductionService.create(user.id, payload.lot, {
        productionDate: payload.productionDate.toISOString().split('T')[0],
        eggsQuantity: payload.eggsQuantity,
        brokenEggs: payload.brokenEggs,
      })

      return response.created(production)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async index({ request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    try {
      const lot = request.input('lot')
      const filters = {
        date: request.input('date'),
        startDate: request.input('startDate'),
        endDate: request.input('endDate'),
        page: Number(request.input('page', 1)),
        limit: Number(request.input('limit', lot ? 10 : 50)),
      }

      const productions = lot
        ? await EggProductionService.listByLot(user.id, lot, filters)
        : await EggProductionService.listAll(user.id, filters)

      return response.ok(productions)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async update({ params, request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    const data = {
      productionDate: request.input('productionDate'),
      eggsQuantity:
        request.input('eggsQuantity') !== undefined
          ? Number(request.input('eggsQuantity'))
          : undefined,
      brokenEggs:
        request.input('brokenEggs') !== undefined ? Number(request.input('brokenEggs')) : undefined,
    }

    const payload = await updateEggProductionValidator.validate(data)

    const productionId = Number(params.id)

    try {
      const production = await EggProductionService.update(user.id, productionId, {
        ...payload,
        productionDate: payload.productionDate
          ? payload.productionDate.toISOString().split('T')[0]
          : undefined,
      })

      return response.ok(production)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async destroy({ params, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    const productionId = Number(params.id)

    try {
      const production = await EggProductionService.delete(user.id, productionId)

      return response.ok(production)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }
}
