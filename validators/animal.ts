import vine from "@vinejs/vine"
import { ANIMAL_STATUS } from "../app/constants/animal_status.js"
import { ANIMAL_TYPES } from "../app/constants/animal_types.js"

export const createAnimalValidator = vine.compile(
    vine.object({
      identification: vine.string().trim().minLength(2).maxLength(100),
      type: vine.enum(ANIMAL_TYPES),
      breed: vine.string().trim().minLength(2).maxLength(100),
      birth_date: vine.date(), 
      status: vine.enum(ANIMAL_STATUS)
    })
)

export const updateAnimalValidator = vine.compile(
    vine.object({
      identification: vine.string().trim().minLength(2).maxLength(100).optional(),
      type: vine.enum(ANIMAL_TYPES).optional(),
      breed: vine.string().trim().minLength(2).maxLength(100).optional(),
      birth_date: vine.date().optional(), 
      status: vine.enum(ANIMAL_STATUS).optional()
    })
)