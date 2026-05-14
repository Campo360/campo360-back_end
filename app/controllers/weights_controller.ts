import type { HttpContext } from '@adonisjs/core/http'
import { WeightService } from '#services/weight_service'
import { createWeightValidator } from '../../validators/weight.js'
import { DateTime } from 'luxon'

export default class WeightsController {
  async store({ request, response, auth, params }: HttpContext) {
    const user = auth.getUserOrFail()

    const animalId = Number(params.animalId)

    const data = {
        weighingDate: request.input('weighingDate'),
        weight: Number(request.input('weight')),
        notes: request.input('notes')
    }

    const payload = await createWeightValidator.validate(data)

    try {
      const result = await WeightService.create(user.id, animalId, 
        {
          ...payload,
          weighingDate: DateTime.fromJSDate(payload.weighingDate)
        }
      )

      return response.created(result)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async index({ response, auth, params }: HttpContext) {
    const user = auth.getUserOrFail()

    const animalId = Number(params.animalId)

    try {
      const weights = await WeightService.listByAnimal(user.id, animalId)

      return response.ok(weights)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async destroy({ response, auth, params }: HttpContext) {
    const user = auth.getUserOrFail()

    const weightId = Number(params.id)

    try {
      const weight = await WeightService.delete(weightId, user.id)

      return response.ok(weight)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }
}