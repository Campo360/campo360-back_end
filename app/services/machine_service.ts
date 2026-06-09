import Machine from '#models/machine'
import { ResourceImageService } from '#services/resource_image_service'
import type { MachineStatus } from '../constants/machine_status.js'

type MachineDTO = {
  name: string
  type: string
  manufacturer?: string | null
  year?: number | null
  serialNumber: string
  hoursOfUse?: number | null
  acquisitionDate?: string | null
  nextMaintenanceDate?: string | null
  notes?: string | null
  fuelConsumption?: number | null
  efficiency?: number | null
  status?: MachineStatus
}

type MachineFilters = {
  status?: MachineStatus
  type?: string
  search?: string
  page?: number
  limit?: number
}

export class MachineService {
  public static async create(userId: number, payload: MachineDTO) {
    const machineExists = await Machine.query()
      .where('user_id', userId)
      .where('serial_number', payload.serialNumber)
      .first()

    if (machineExists) {
      throw new Error('MACHINE_SERIAL_NUMBER_ALREADY_EXISTS')
    }

    return Machine.create({
      ...payload,
      userId,
      status: payload.status ?? 'ativo',
    })
  }

  public static async list(userId: number, filters?: MachineFilters) {
    const page = filters?.page ?? 1
    const limit = filters?.limit ?? 10

    const query = Machine.query().where('user_id', userId).orderBy('created_at', 'desc')

    if (filters?.status) {
      query.where('status', filters.status)
    }

    if (filters?.type) {
      query.whereILike('type', `%${filters.type}%`)
    }

    if (filters?.search) {
      query.where((builder) => {
        builder
          .whereILike('name', `%${filters.search}%`)
          .orWhereILike('type', `%${filters.search}%`)
          .orWhereILike('manufacturer', `%${filters.search}%`)
          .orWhereILike('serial_number', `%${filters.search}%`)
      })
    }

    return query.paginate(page, limit)
  }

  public static async findById(userId: number, machineId: number) {
    return Machine.query().where('id', machineId).where('user_id', userId).firstOrFail()
  }

  public static async update(userId: number, machineId: number, payload: Partial<MachineDTO>) {
    const machine = await this.findById(userId, machineId)

    if (payload.serialNumber && payload.serialNumber !== machine.serialNumber) {
      const serialExists = await Machine.query()
        .where('user_id', userId)
        .where('serial_number', payload.serialNumber)
        .whereNot('id', machine.id)
        .first()

      if (serialExists) {
        throw new Error('MACHINE_SERIAL_NUMBER_ALREADY_EXISTS')
      }
    }

    machine.merge(payload)

    await machine.save()

    return machine
  }

  public static async delete(userId: number, machineId: number) {
    const machine = await this.findById(userId, machineId)

    await machine.delete()
    await ResourceImageService.deleteSafely(machine.imagePath)

    return machine
  }
}
