import vine from '@vinejs/vine'

export const createEggProductionValidator = vine.compile(
  vine.object({
    lot: vine.string().trim().minLength(1),

    productionDate: vine.date(),

    eggsQuantity: vine.number().min(0),

    brokenEggs: vine.number().min(0).optional(),
  })
)

export const updateEggProductionValidator = vine.compile(
  vine.object({
    productionDate: vine.date().optional(),

    eggsQuantity: vine.number().min(0).optional(),

    brokenEggs: vine.number().min(0).optional(),
  })
)
