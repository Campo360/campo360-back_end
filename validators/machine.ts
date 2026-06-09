import vine from '@vinejs/vine'
import { MACHINE_STATUS } from '../app/constants/machine_status.js'

export const createMachineValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(2).maxLength(100),

    type: vine.string().trim().minLength(2).maxLength(50),

    manufacturer: vine.string().trim().maxLength(100).optional(),

    year: vine.number().min(1900).max(new Date().getFullYear()).optional(),

    serialNumber: vine.string().trim().minLength(3).maxLength(100),

    hoursOfUse: vine.number().min(0).optional(),

    acquisitionDate: vine.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),

    nextMaintenanceDate: vine.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),

    notes: vine.string().trim().maxLength(500).optional(),

    fuelConsumption: vine.number().min(0).optional(),

    efficiency: vine.number().min(0).max(100).optional(),

    status: vine.enum(MACHINE_STATUS).optional(),
  })
)

export const updateMachineValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(2).maxLength(100).optional(),

    type: vine.string().trim().minLength(2).maxLength(50).optional(),

    manufacturer: vine.string().trim().maxLength(100).optional(),

    year: vine.number().min(1900).max(new Date().getFullYear()).optional(),

    serialNumber: vine.string().trim().minLength(3).maxLength(100).optional(),

    hoursOfUse: vine.number().min(0).optional(),

    acquisitionDate: vine.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),

    nextMaintenanceDate: vine.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),

    notes: vine.string().trim().maxLength(500).optional(),

    fuelConsumption: vine.number().min(0).optional(),

    efficiency: vine.number().min(0).max(100).optional(),

    status: vine.enum(MACHINE_STATUS).optional(),
  })
)
