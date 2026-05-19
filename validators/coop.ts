import vine from '@vinejs/vine'
import { COOP_STATUS } from '../app/constants/coop_status.js'

export const createCoopValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(2).maxLength(100),

    birdsQuantity: vine.number().min(0),

    status: vine.enum(COOP_STATUS).optional(),
  })
)

export const updateCoopValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(2).maxLength(100).optional(),

    birdsQuantity: vine.number().min(0).optional(),

    status: vine.enum(COOP_STATUS).optional(),
  })
)
