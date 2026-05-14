import type { HttpContext } from '@adonisjs/core/http'
import { SlaughterService } from '#services/slaughter_service'
import { createSlaughterSettingValidator, updateSlaughterSettingValidator } from '../../validators/slaughter_setting.js'

export default class SlaughtersController {
  async store({ request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    try {
      const data = {
        targetWeight: Number(request.input('targetWeight')),
        minimumAgeMonths: Number(request.input('minimumAgeMonths')),
        dailyGain: Number(request.input('dailyGain')),
      }

      const payload = await createSlaughterSettingValidator.validate(data)

      const settings = await SlaughterService.updateSettings(user.id, payload)

      return response.created(settings)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async update({ request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    try {
      const data = {
        targetWeight: Number(request.input('targetWeight')),
        minimumAgeMonths: Number(request.input('minimumAgeMonths')),
        dailyGain: Number(request.input('dailyGain')),
      }

      const payload = await updateSlaughterSettingValidator.validate(data)

      const settings = await SlaughterService.updateSettings(user.id, payload)

      return response.ok(settings)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async showSettings({ response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    const settings = await SlaughterService.getSettings(user.id)

    return response.ok(settings)
  }

  async showEstimate({ response, auth, params }: HttpContext) {
    const user = auth.getUserOrFail()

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
    const user = auth.getUserOrFail()

    try {
      const estimates = await SlaughterService.estimateForAll(user.id)

      return response.ok(estimates)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }
}