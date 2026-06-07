import type { HttpContext } from '@adonisjs/core/http'
import { MilkProductionService } from '#services/milk_production_service'
import {
  createMilkProductionValidator,
  updateMilkProductionValidator,
} from '../../validators/milk_production.js'

export default class MilkProductionsController {
  async indexAll({ request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    try {
      const filters = {
        date: request.input('date'),
        startDate: request.input('startDate'),
        endDate: request.input('endDate'),
        page: Number(request.input('page', 1)),
        limit: Number(request.input('limit', 50)),
      }

      const productions = await MilkProductionService.listAll(user.id, filters)
      return response.ok(productions)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async store({ request, response, auth, params }: HttpContext) {
    const user = auth.getUserOrFail()

    try {
      const data = {
        productionDate: request.input('productionDate'),
        litersQuantity: Number(request.input('litersQuantity')),
        observations: request.input('observations'),
      }

      const payload = await createMilkProductionValidator.validate(data)

      const animalId = Number(params.animalId)

      const production = await MilkProductionService.create(user.id, animalId, {
        ...payload,
        productionDate: payload.productionDate.toISOString().split('T')[0],
      })

      return response.created(production)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async index({ request, response, auth, params }: HttpContext) {
    const user = auth.getUserOrFail()

    try {
      const filters = {
        date: request.input('date'),
        startDate: request.input('startDate'),
        endDate: request.input('endDate'),
        page: Number(request.input('page', 1)),
        limit: Number(request.input('limit', 10)),
      }

      const animalId = Number(params.animalId)

      const productions = await MilkProductionService.listByAnimal(user.id, animalId, filters)

      return response.ok(productions)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async update({ params, request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    const data = {
      productionDate: request.input('productionDate'),
      litersQuantity:
        request.input('litersQuantity') !== undefined
          ? Number(request.input('litersQuantity'))
          : undefined,
      observations: request.input('observations'),
    }

    const payload = await updateMilkProductionValidator.validate(data)

    const productionId = Number(params.id)

    try {
      const production = await MilkProductionService.update(user.id, productionId, {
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
      const production = await MilkProductionService.delete(user.id, productionId)

      return response.ok(production)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }
}
