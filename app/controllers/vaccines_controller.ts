import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'
import { VaccineService } from '#services/vaccine_service'
import { createVaccineValidator, updateVaccineValidator } from '../../validators/vaccine.js'

export default class VaccinesController {
  async store({ request, response, auth, params }: HttpContext) {
    const user = auth.getUserOrFail()

    try {
      const data = {
        vaccineType: request.input('vaccineType'),
        applicationDate: request.input('applicationDate'),
        nextDoseDate: request.input('nextDoseDate'),
        responsible: request.input('responsible'),
        observations: request.input('observations'),
      }

      const payload = await createVaccineValidator.validate(data)

      const animalId = Number(params.animalId)

      const vaccine = await VaccineService.create(user.id, animalId, {
        ...payload,
        applicationDate: DateTime.fromJSDate(payload.applicationDate),
        nextDoseDate: payload.nextDoseDate ? DateTime.fromJSDate(payload.nextDoseDate) : undefined,
      })

      return response.created(vaccine)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async index({ response, auth, params }: HttpContext) {
    const user = auth.getUserOrFail()

    try {
      const animalId = Number(params.animalId)
      const vaccines = await VaccineService.listByAnimal(user.id, animalId)
      return response.ok(vaccines)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async update({ params, request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    const data = {
      vaccineType: request.input('vaccineType'),
      applicationDate: request.input('applicationDate'),
      nextDoseDate: request.input('nextDoseDate'),
      responsible: request.input('responsible'),
      observations: request.input('observations'),
    }

    const payload = await updateVaccineValidator.validate(data)

    const vaccineId = Number(params.id)

    try {
      const vaccine = await VaccineService.update(user.id, vaccineId, {
        ...payload,
        applicationDate: payload.applicationDate
          ? DateTime.fromJSDate(payload.applicationDate)
          : undefined,
        nextDoseDate: payload.nextDoseDate ? DateTime.fromJSDate(payload.nextDoseDate) : undefined,
      })

      return response.ok(vaccine)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async destroy({ params, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    const vaccineId = Number(params.id)

    try {
      const vaccine = await VaccineService.delete(user.id, vaccineId)

      return response.ok(vaccine)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }
}
