import vine from '@vinejs/vine'
import { MACHINE_STATUS } from '../app/constants/machine_status.js'

export const createMachineValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(2).maxLength(100),

    type: vine.string().trim().minLength(2).maxLength(50),

    manufacturer: vine.string().trim().maxLength(100).optional(),

    year: vine.number().min(1900).max(new Date().getFullYear()).optional(),

    serialNumber: vine.string().trim().minLength(3).maxLength(100),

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

    status: vine.enum(MACHINE_STATUS).optional(),
  })
)
