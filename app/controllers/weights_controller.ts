import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'
import { WeightService } from '#services/weight_service'

export default class WeightsController {
  async store({ request, response, auth, params }: HttpContext) {
    const user = auth.user

    if (!user) {
      return response.unauthorized({ message: 'Usuário não autenticado' })
    }

    const animalId = Number(params.animalId)

    const weighingDate = request.input('weighingDate')
    const weight = Number(request.input('weight'))
    const notes = request.input('notes')

    try {
      const result = await WeightService.create(user.id, animalId, {
        weighingDate: DateTime.fromISO(weighingDate),
        weight,
        notes,
      })

      return response.created(result)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async index({ response, auth, params }: HttpContext) {
    const user = auth.user

    if (!user) {
      return response.unauthorized({ message: 'Usuário não autenticado' })
    }

    const animalId = Number(params.animalId)

    try {
      const weights = await WeightService.listByAnimal(user.id, animalId)

      return response.ok(weights)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async destroy({ response, auth, params }: HttpContext) {
    const user = auth.user

    if (!user) {
      return response.unauthorized({ message: 'Usuário não autenticado' })
    }

    const weightId = Number(params.id)

    try {
      const weight = await WeightService.delete(weightId, user.id)

      return response.ok(weight)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }
}