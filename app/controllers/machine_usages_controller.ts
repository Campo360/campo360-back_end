import type { HttpContext } from '@adonisjs/core/http'
import { createUsageValidator, updateUsageValidator } from '../../validators/machine_usage.js'
import MachineUsage from '#models/machine_usage'
import Machine from '#models/machine'

export default class MachineUsagesController {
  async store({ params, request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()
    const machineId = Number(params.machineId)

    const machine = await Machine.query()
      .where('id', machineId)
      .where('user_id', user.id)
      .firstOrFail()

    try {
      const payload = await createUsageValidator.validate({
        usageDate: request.input('usageDate'),
        durationHours: request.input('durationHours'),
        activity: request.input('activity'),
        operator: request.input('operator'),
        notes: request.input('notes'),
      })

      const usage = await MachineUsage.create({
        ...payload,
        machineId,
        userId: user.id,
      })

      const currentHours = machine.hoursOfUse ?? 0
      machine.hoursOfUse = Math.round((currentHours + payload.durationHours) * 100) / 100
      await machine.save()

      return response.created(usage)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async update({ params, request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()
    const machineId = Number(params.machineId)
    const usageId = Number(params.id)

    await Machine.query().where('id', machineId).where('user_id', user.id).firstOrFail()

    const usage = await MachineUsage.query()
      .where('id', usageId)
      .where('machine_id', machineId)
      .where('user_id', user.id)
      .firstOrFail()

    try {
      const payload = await updateUsageValidator.validate({
        usageDate: request.input('usageDate'),
        durationHours: request.input('durationHours'),
        activity: request.input('activity'),
        operator: request.input('operator'),
        notes: request.input('notes'),
      })

      usage.merge(payload)
      await usage.save()

      return response.ok(usage)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async index({ params, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()
    const machineId = Number(params.machineId)

    await Machine.query().where('id', machineId).where('user_id', user.id).firstOrFail()

    const usages = await MachineUsage.query()
      .where('machine_id', machineId)
      .where('user_id', user.id)
      .orderBy('usage_date', 'desc')

    return response.ok(usages)
  }
}
