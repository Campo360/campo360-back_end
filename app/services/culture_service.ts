import Culture from '#models/culture'
import { DateTime } from 'luxon'
import { CultureStatus } from '../constants/culture_status.js'
import type { CultureType } from '../constants/culture_type.js'

type CultureDTO = {
  cultureName: string
  area: number
  plantingDate: DateTime
  status: CultureStatus
  userId: number
  cultureType?: CultureType | null
}

type CultureFilters = {
  plantingDate?: Date
  status?: CultureStatus
  search?: string
  page?: number
  limit?: number
}

export class CultureService {
  public static async create(data: CultureDTO) {
    const cultureExists = await Culture.query()
      .where('culture_name', data.cultureName)
      .where('user_id', data.userId)
      .first()

    if (cultureExists) {
      throw new Error('CULTURE_ALREADY_EXISTS')
    }

    return Culture.create(data)
  }

  public static async update(id: number, userId: number, payload: Partial<CultureDTO>) {
    const culture = await Culture.query().where('id', id).where('user_id', userId).firstOrFail()

    culture.merge(payload)
    await culture.save()

    return culture
  }

  public static async harvest(id: number, userId: number) {
    const culture = await Culture.query().where('id', id).where('user_id', userId).firstOrFail()
    culture.status = 'colhida'
    culture.harvestDate = DateTime.now().startOf('day')
    await culture.save()
    return culture
  }

  public static async delete(id: number, userId: number) {
    const culture = await Culture.query().where('id', id).where('user_id', userId).firstOrFail()

    await culture.delete()

    return culture
  }

  public static async findById(id: number, userId: number) {
    return Culture.query().where('id', id).where('user_id', userId).firstOrFail()
  }

  public static async list(userId: number, filters?: CultureFilters) {
    const page = filters?.page ?? 1
    const limit = filters?.limit ?? 10

    const query = Culture.query().where('user_id', userId).orderBy('created_at', 'desc')

    if (filters?.plantingDate) {
      query.where('planting_date', filters.plantingDate)
    }

    if (filters?.status) {
      query.where('status', filters.status)
    }

    if (filters?.search) {
      query.where((builder) => {
        builder.whereILike('culture_name', `%${filters.search}%`)
      })
    }

    return query.paginate(page, limit)
  }
}
