import vine from '@vinejs/vine'

export const createUserValidator = vine.compile(
    vine.object({
        full_name: vine.string().trim().nullable(),
        email: vine.string().trim().email(),
        password: vine.string().trim().minLength(12).regex(/^(?=.*[A-Z])(?=.*\d).+$/),
        profile_type: vine.number(),
    })
)

export const updateUserValidator = vine.compile(
    vine.object({
        full_name: vine.string().trim().nullable(),
        email: vine.string().trim().email(),
        password: vine.string().trim().minLength(12).regex(/^(?=.*[A-Z])(?=.*\d).+$/),
        profile_type: vine.number(),
    })
)