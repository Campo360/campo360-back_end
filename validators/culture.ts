import vine from '@vinejs/vine'
import { CULTURE_STATUS } from '../app/constants/culture_status.js'

export const createCultureValidator = vine.compile(
  vine.object({
    cultureName: vine.string().trim().minLength(2).maxLength(100),

    area: vine.number().positive(),

    plantingDate: vine.date(),

    harvestDays: vine.number().positive(),

    status: vine.enum(CULTURE_STATUS),
  })
)

export const updateCultureValidator = vine.compile(
  vine.object({
    cultureName: vine.string().trim().minLength(2).maxLength(100).optional(),

    area: vine.number().positive().optional(),

    plantingDate: vine.date().optional(),

    harvestDays: vine.number().positive().optional(),

    status: vine.enum(CULTURE_STATUS).optional(),
  })
)