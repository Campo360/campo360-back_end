import vine from '@vinejs/vine'

export const createMilkProductionValidator = vine.compile(
  vine.object({
    productionDate: vine.date(),

    litersQuantity: vine.number().min(0),

    observations: vine.string().optional(),
  })
)

export const updateMilkProductionValidator = vine.compile(
  vine.object({
    productionDate: vine.date().optional(),

    litersQuantity: vine.number().min(0).optional(),

    observations: vine.string().optional(),
  })
)
