import type { HttpContext } from '@adonisjs/core/http'
import { SlaughterService } from '#services/slaughter_service'

export default class SlaughtersController {
  async store({ request, response, auth }: HttpContext) {
    const user = auth.user

    if (!user) {
      return response.unauthorized({ message: 'Usuário não autenticado' })
    }

    try {
      const payload = {
        targetWeight: Number(request.input('targetWeight')),
        minimumAgeMonths: Number(request.input('minimumAgeMonths')),
        dailyGain: Number(request.input('dailyGain')),
      }

      const settings = await SlaughterService.updateSettings(user.id, payload)

      return response.created(settings)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async update({ request, response, auth }: HttpContext) {
    const user = auth.user

    if (!user) {
      return response.unauthorized({ message: 'Usuário não autenticado' })
    }

    try {
      const payload = {
        targetWeight: Number(request.input('targetWeight')),
        minimumAgeMonths: Number(request.input('minimumAgeMonths')),
        dailyGain: Number(request.input('dailyGain')),
      }

      const settings = await SlaughterService.updateSettings(user.id, payload)

      return response.ok(settings)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async showSettings({ response, auth }: HttpContext) {
    const user = auth.user

    if (!user) {
      return response.unauthorized({ message: 'Usuário não autenticado' })
    }

    const settings = await SlaughterService.getSettings(user.id)

    return response.ok(settings)
  }

  async showEstimate({ response, auth, params }: HttpContext) {
    const user = auth.user

    if (!user) {
      return response.unauthorized({ message: 'Usuário não autenticado' })
    }

    try {
      const estimate = await SlaughterService.estimateForAnimal(
        user.id,
        Number(params.animalId)
      )

      return response.ok(estimate)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async index({ response, auth }: HttpContext) {
    const user = auth.user

    if (!user) {
      return response.unauthorized({ message: 'Usuário não autenticado' })
    }

    try {
      const estimates = await SlaughterService.estimateForAll(user.id)

      return response.ok(estimates)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }
}