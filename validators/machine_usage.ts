import vine from '@vinejs/vine'

export const createUsageValidator = vine.compile(
  vine.object({
    usageDate: vine.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/),
    durationHours: vine.number().min(0.5),
    activity: vine.string().trim().minLength(2).maxLength(100),
    operator: vine.string().trim().maxLength(150).optional(),
    notes: vine.string().trim().maxLength(500).optional(),
  })
)

export const updateUsageValidator = vine.compile(
  vine.object({
    usageDate: vine.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    durationHours: vine.number().min(0.5).optional(),
    activity: vine.string().trim().minLength(2).maxLength(100).optional(),
    operator: vine.string().trim().maxLength(150).optional(),
    notes: vine.string().trim().maxLength(500).optional(),
  })
)
