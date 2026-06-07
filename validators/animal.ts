import vine from '@vinejs/vine'
import { ANIMAL_STATUS } from '../app/constants/animal_status.js'
import { ANIMAL_TYPES } from '../app/constants/animal_types.js'

export const createAnimalValidator = vine.compile(
  vine.object({
    identification: vine.string().trim().minLength(2).maxLength(100),
    type: vine.enum(ANIMAL_TYPES),
    breed: vine.string().trim().minLength(2).maxLength(100),
    birthDate: vine.date(),
    status: vine.enum(ANIMAL_STATUS),
    entryDate: vine.date().optional(),
    lot: vine.string().trim().maxLength(200).optional(),
    notes: vine.string().trim().optional(),
  })
)

export const updateAnimalValidator = vine.compile(
  vine.object({
    identification: vine.string().trim().minLength(2).maxLength(100).optional(),
    type: vine.enum(ANIMAL_TYPES).optional(),
    breed: vine.string().trim().minLength(2).maxLength(100).optional(),
    birthDate: vine.date().optional(),
    status: vine.enum(ANIMAL_STATUS).optional(),
    entryDate: vine.date().optional(),
    lot: vine.string().trim().maxLength(200).optional(),
    notes: vine.string().trim().optional(),
  })
)
