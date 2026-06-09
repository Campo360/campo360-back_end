import vine from '@vinejs/vine'

export const createMaintenanceValidator = vine.compile(
  vine.object({
    type: vine.enum(['preventiva', 'corretiva']),
    service: vine.string().trim().minLength(2).maxLength(150),
    scheduledDate: vine.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/),
    technician: vine.string().trim().maxLength(150).optional(),
    notes: vine.string().trim().maxLength(500).optional(),
  })
)

export const updateMaintenanceValidator = vine.compile(
  vine.object({
    type: vine.enum(['preventiva', 'corretiva']).optional(),
    service: vine.string().trim().minLength(2).maxLength(150).optional(),
    scheduledDate: vine.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    technician: vine.string().trim().maxLength(150).optional(),
    notes: vine.string().trim().maxLength(500).optional(),
  })
)
