import vine from '@vinejs/vine'

export const createVaccineValidator = vine.compile(
  vine.object({
    vaccineType: vine.string().trim().minLength(2).maxLength(100),

    applicationDate: vine.date(),

    nextDoseDate: vine.date().optional(),

    responsible: vine.string().trim().maxLength(100).optional(),

    observations: vine.string().optional(),
  })
)

export const updateVaccineValidator = vine.compile(
  vine.object({
    vaccineType: vine.string().trim().minLength(2).maxLength(100).optional(),

    applicationDate: vine.date().optional(),

    nextDoseDate: vine.date().optional(),

    responsible: vine.string().trim().maxLength(100).optional(),

    observations: vine.string().optional(),
  })
)
