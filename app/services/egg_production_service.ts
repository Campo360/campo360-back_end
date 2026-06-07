import EggProduction from '#models/egg_production'
import Animal from '#models/animal'
import { DateTime } from 'luxon'

type EggProductionDTO = {
  productionDate: string
  eggsQuantity: number
  brokenEggs?: number
}

type EggProductionFilters = {
  date?: string
  startDate?: string
  endDate?: string
  page?: number
  limit?: number
}

export class EggProductionService {
  public static async create(userId: number, lot: string, payload: EggProductionDTO) {
    const hasAnimals = await Animal.query()
      .where('user_id', userId)
      .where('type', 'galinha')
      .where('lot', lot)
      .where('status', 'ativo')
      .first()

    if (!hasAnimals) {
      throw new Error('LOT_NOT_FOUND_OR_NO_ACTIVE_BIRDS')
    }

    if (payload.eggsQuantity < 0) {
      throw new Error('EGGS_QUANTITY_CANNOT_BE_NEGATIVE')
    }

    if ((payload.brokenEggs ?? 0) < 0) {
      throw new Error('BROKEN_EGGS_CANNOT_BE_NEGATIVE')
    }

    if (payload.productionDate > DateTime.now().toSQLDate()!) {
      throw new Error('PRODUCTION_DATE_CANNOT_BE_IN_THE_FUTURE')
    }

    const alreadyExists = await EggProduction.query()
      .where('user_id', userId)
      .where('lot', lot)
      .where('production_date', payload.productionDate)
      .first()

    if (alreadyExists) {
      throw new Error('LOT_ALREADY_HAS_EGG_PRODUCTION_ON_THIS_DATE')
    }

    return EggProduction.create({
      userId,
      lot,
      productionDate: payload.productionDate,
      eggsQuantity: payload.eggsQuantity,
      brokenEggs: payload.brokenEggs ?? 0,
    })
  }

  public static async listAll(userId: number, filters?: EggProductionFilters) {
    const page = filters?.page ?? 1
    const limit = filters?.limit ?? 50

    const query = EggProduction.query()
      .where('user_id', userId)
      .orderBy('production_date', 'desc')

    if (filters?.date) query.where('production_date', filters.date)
    if (filters?.startDate) query.where('production_date', '>=', filters.startDate)
    if (filters?.endDate) query.where('production_date', '<=', filters.endDate)

    return query.paginate(page, limit)
  }

  public static async listByLot(userId: number, lot: string, filters?: EggProductionFilters) {
    const page = filters?.page ?? 1
    const limit = filters?.limit ?? 10

    const query = EggProduction.query()
      .where('user_id', userId)
      .where('lot', lot)
      .orderBy('production_date', 'desc')

    if (filters?.date) {
      query.where('production_date', filters.date)
    }

    if (filters?.startDate) {
      query.where('production_date', '>=', filters.startDate)
    }

    if (filters?.endDate) {
      query.where('production_date', '<=', filters.endDate)
    }

    return query.paginate(page, limit)
  }

  public static async update(
    userId: number,
    productionId: number,
    payload: Partial<EggProductionDTO>
  ) {
    const production = await EggProduction.query()
      .where('id', productionId)
      .where('user_id', userId)
      .firstOrFail()

    if (production.productionDate !== DateTime.now().toSQLDate()) {
      throw new Error('ONLY_TODAY_PRODUCTION_CAN_BE_UPDATED')
    }

    if (payload.eggsQuantity !== undefined && payload.eggsQuantity < 0) {
      throw new Error('EGGS_QUANTITY_CANNOT_BE_NEGATIVE')
    }

    if (payload.brokenEggs !== undefined && payload.brokenEggs < 0) {
      throw new Error('BROKEN_EGGS_CANNOT_BE_NEGATIVE')
    }

    production.merge(payload)

    await production.save()

    return production
  }

  public static async delete(userId: number, productionId: number) {
    const production = await EggProduction.query()
      .where('id', productionId)
      .where('user_id', userId)
      .firstOrFail()

    await production.delete()

    return production
  }
}
