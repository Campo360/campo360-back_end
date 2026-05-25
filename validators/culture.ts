import vine from '@vinejs/vine'
import { CULTURE_STATUS } from '../app/constants/culture_status.js'
import { CULTURE_TYPE } from '../app/constants/culture_type.js'

export const createCultureValidator = vine.compile(
  vine.object({
    cultureName: vine.string().trim().minLength(2).maxLength(100),

    area: vine.number().min(0.01),

    plantingDate: vine.date(),

    harvestDays: vine.number().min(1),

    status: vine.enum(CULTURE_STATUS),

    cultureType: vine.enum(CULTURE_TYPE).optional(),
  })
)

export const updateCultureValidator = vine.compile(
  vine.object({
    cultureName: vine.string().trim().minLength(2).maxLength(100).optional(),

    area: vine.number().min(0.01).optional(),

    plantingDate: vine.date().optional(),

    harvestDays: vine.number().min(1).optional(),

    status: vine.enum(CULTURE_STATUS).optional(),

    cultureType: vine.enum(CULTURE_TYPE).optional(),
  })
)
