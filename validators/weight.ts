import vine from '@vinejs/vine'

export const createWeightValidator = vine.compile(
  vine.object({
    weighingDate: vine.date(),

    weight: vine.number().min(0.01),

    notes: vine.string().trim().maxLength(500).optional(),
  })
)

export const updateWeightValidator = vine.compile(
  vine.object({
    weighingDate: vine.date().optional(),

    weight: vine.number().min(0.01).optional(),

    notes: vine.string().trim().maxLength(500).optional(),
  })
)
