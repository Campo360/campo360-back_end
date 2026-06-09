import vine from '@vinejs/vine'

export const createUserValidator = vine.compile(
  vine.object({
    full_name: vine
      .string()
      .trim()
      .regex(/^\s*\S+(?:\s+\S+)+\s*$/),
    email: vine.string().trim().email(),
    password: vine
      .string()
      .trim()
      .minLength(12)
      .regex(/^(?=.*[A-Z])(?=.*\d).+$/),
    profile_type: vine.number(),
    city: vine.string().optional(),
    state: vine.string().maxLength(2).optional(),
  })
)

export const updateUserValidator = vine.compile(
  vine.object({
    full_name: vine
      .string()
      .trim()
      .regex(/^\s*\S+(?:\s+\S+)+\s*$/),
    email: vine.string().trim().email(),
    password: vine
      .string()
      .trim()
      .minLength(12)
      .regex(/^(?=.*[A-Z])(?=.*\d).+$/)
      .optional(),
    profile_type: vine.number(),
    city: vine.string().optional(),
    state: vine.string().maxLength(2).optional(),
  })
)
