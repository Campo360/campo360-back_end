import Animal from '#models/animal'
import { ResourceImageService } from '#services/resource_image_service'
import { DateTime } from 'luxon'
import type { AnimalTypes } from '../constants/animal_types.js'
import type { AnimalStatus } from '../constants/animal_status.js'

type AnimalDTO = {
  identification: string
  type: AnimalTypes
  breed: string
  birthDate: DateTime
  status: AnimalStatus
  entryDate?: DateTime | null
  lot?: string | null
  notes?: string | null
}

type AnimalFilters = {
  type?: AnimalTypes
  status?: AnimalStatus
  breed?: string
  search?: string
  page?: number
  limit?: number
}

export class AnimalService {
  public static async create(userId: number, data: AnimalDTO) {
    const animalExists = await Animal.query()
      .where('user_id', userId)
      .where('identification', data.identification)
      .first()

    if (animalExists) {
      throw new Error('ANIMAL_IDENTIFICATION_ALREADY_EXISTS')
    }

    if (data.birthDate > DateTime.now()) {
      throw new Error('BIRTH_DATE_CANNOT_BE_FUTURE')
    }

    return Animal.create({
      identification: data.identification,
      type: data.type,
      breed: data.breed,
      birthDate: data.birthDate,
      status: data.status,
      entryDate: data.entryDate ?? null,
      lot: data.lot ?? null,
      notes: data.notes ?? null,
      userId,
    })
  }

  public static async update(id: number, userId: number, payload: Partial<AnimalDTO>) {
    const animal = await Animal.query().where('id', id).where('user_id', userId).firstOrFail()

    animal.merge({
      identification: payload.identification,
      type: payload.type,
      breed: payload.breed,
      birthDate: payload.birthDate,
      status: payload.status,
      entryDate: payload.entryDate ?? animal.entryDate,
      lot: payload.lot ?? animal.lot,
      notes: payload.notes ?? animal.notes,
    })
    await animal.save()

    return animal
  }

  public static async slaughter(id: number, userId: number) {
    const animal = await Animal.query().where('id', id).where('user_id', userId).firstOrFail()

    animal.merge({ status: 'abatido', slaughterDate: DateTime.now() })
    await animal.save()

    return animal
  }

  public static async delete(id: number, userId: number) {
    const animal = await Animal.query().where('id', id).where('user_id', userId).firstOrFail()

    await animal.delete()
    await ResourceImageService.deleteSafely(animal.imagePath)

    return animal
  }

  public static async findById(id: number, userId: number) {
    return Animal.query().where('id', id).where('user_id', userId).firstOrFail()
  }

  public static async list(userId: number, filters?: AnimalFilters) {
    const page = filters?.page ?? 1
    const limit = filters?.limit ?? 10

    const query = Animal.query().where('user_id', userId).orderBy('created_at', 'desc')

    if (filters?.type) {
      query.where('type', filters.type)
    }

    if (filters?.status) {
      query.where('status', filters.status)
    }

    if (filters?.breed) {
      query.whereILike('breed', `%${filters.breed}%`)
    }

    if (filters?.search) {
      query.where((builder) => {
        builder
          .whereILike('identification', `%${filters.search}%`)
          .orWhereILike('breed', `%${filters.search}%`)
      })
    }

    return query.paginate(page, limit)
  }
}
