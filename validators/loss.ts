import vine from '@vinejs/vine'
import { LOSS_CAUSES } from '../app/constants/loss_causes.js'
import { LOSS_UNITS } from '../app/constants/loss_units.js'

export const createLossValidator = vine.compile(
  vine.object({
    cultureId: vine.number().positive(),

    lossDate: vine.date().beforeOrEqual('today'),

    quantity: vine.number().positive(),

    cause: vine.enum(LOSS_CAUSES),

    unit: vine.enum(LOSS_UNITS),

    observations: vine.string().trim().maxLength(1000).optional(),
  })
)

export const updateLossValidator = vine.compile(
  vine.object({
    cultureId: vine.number().positive().optional(),

    lossDate: vine.date().beforeOrEqual('today').optional(),

    quantity: vine.number().positive().optional(),

    cause: vine.enum(LOSS_CAUSES).optional(),

    unit: vine.enum(LOSS_UNITS),

    observations: vine.string().trim().maxLength(1000).optional(),
  })
)