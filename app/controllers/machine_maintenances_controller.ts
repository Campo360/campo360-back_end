import type { HttpContext } from '@adonisjs/core/http'
import { createMaintenanceValidator, updateMaintenanceValidator } from '../../validators/machine_maintenance.js'
import MachineMaintenance from '#models/machine_maintenance'
import Machine from '#models/machine'

export default class MachineMaintenancesController {
  async store({ params, request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()
    const machineId = Number(params.machineId)

    await Machine.query().where('id', machineId).where('user_id', user.id).firstOrFail()

    try {
      const payload = await createMaintenanceValidator.validate({
        type: request.input('type'),
        service: request.input('service'),
        scheduledDate: request.input('scheduledDate'),
        technician: request.input('technician'),
        notes: request.input('notes'),
      })

      const maintenance = await MachineMaintenance.create({
        ...payload,
        machineId,
        userId: user.id,
      })

      return response.created(maintenance)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async update({ params, request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()
    const machineId = Number(params.machineId)
    const maintenanceId = Number(params.id)

    await Machine.query().where('id', machineId).where('user_id', user.id).firstOrFail()

    const maintenance = await MachineMaintenance.query()
      .where('id', maintenanceId)
      .where('machine_id', machineId)
      .where('user_id', user.id)
      .firstOrFail()

    try {
      const payload = await updateMaintenanceValidator.validate({
        type: request.input('type'),
        service: request.input('service'),
        scheduledDate: request.input('scheduledDate'),
        technician: request.input('technician'),
        notes: request.input('notes'),
      })

      maintenance.merge(payload)
      await maintenance.save()

      return response.ok(maintenance)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async index({ params, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()
    const machineId = Number(params.machineId)

    await Machine.query().where('id', machineId).where('user_id', user.id).firstOrFail()

    const maintenances = await MachineMaintenance.query()
      .where('machine_id', machineId)
      .where('user_id', user.id)
      .orderBy('scheduled_date', 'desc')

    return response.ok(maintenances)
  }
}
