import vine from '@vinejs/vine'

export const createWeightValidator = vine.compile(
  vine.object({
    weighingDate: vine.date(),

    weight: vine.number().positive(),

    notes: vine.string().trim().maxLength(500).optional(),
  })
)