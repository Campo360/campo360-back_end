import Coop from '#models/coop'
import { ResourceImageService } from '#services/resource_image_service'

type CoopDTO = {
  name: string
  birdsQuantity: number
  status?: 'ativo' | 'inativo'
}

type CoopFilters = {
  status?: 'ativo' | 'inativo'
  search?: string
  page?: number
  limit?: number
}

export class CoopService {
  public static async create(userId: number, payload: CoopDTO) {
    if (payload.birdsQuantity < 0) {
      throw new Error('BIRDS_QUANTITY_CANNOT_BE_NEGATIVE')
    }

    return Coop.create({
      ...payload,
      userId,
      status: payload.status ?? 'ativo',
    })
  }

  public static async list(userId: number, filters?: CoopFilters) {
    const page = filters?.page ?? 1
    const limit = filters?.limit ?? 10

    const query = Coop.query().where('user_id', userId).orderBy('created_at', 'desc')

    if (filters?.status) {
      query.where('status', filters.status)
    }

    if (filters?.search) {
      query.whereILike('name', `%${filters.search}%`)
    }

    return query.paginate(page, limit)
  }

  public static async findById(userId: number, coopId: number) {
    return Coop.query().where('id', coopId).where('user_id', userId).firstOrFail()
  }

  public static async update(userId: number, coopId: number, payload: Partial<CoopDTO>) {
    const coop = await this.findById(userId, coopId)

    if (payload.birdsQuantity !== undefined && payload.birdsQuantity < 0) {
      throw new Error('BIRDS_QUANTITY_CANNOT_BE_NEGATIVE')
    }

    coop.merge(payload)

    await coop.save()

    return coop
  }

  public static async delete(userId: number, coopId: number) {
    const coop = await this.findById(userId, coopId)

    await coop.delete()
    await ResourceImageService.deleteSafely(coop.imagePath)

    return coop
  }
}
