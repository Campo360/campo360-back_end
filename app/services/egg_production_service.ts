import EggProduction from '#models/egg_production'
import Coop from '#models/coop'
import { DateTime } from 'luxon'

type EggProductionDTO = {
  productionDate: DateTime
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
  public static async create(userId: number, coopId: number, payload: EggProductionDTO) {
    const coop = await Coop.query()
      .where('id', coopId)
      .where('user_id', userId)
      .firstOrFail()

    if (payload.eggsQuantity < 0) {
      throw new Error('EGGS_QUANTITY_CANNOT_BE_NEGATIVE')
    }

    if ((payload.brokenEggs ?? 0) < 0) {
      throw new Error('BROKEN_EGGS_CANNOT_BE_NEGATIVE')
    }

    if (payload.productionDate > DateTime.now()) {
      throw new Error('PRODUCTION_DATE_CANNOT_BE_IN_THE_FUTURE')
    }

    const productionDate = payload.productionDate.toSQLDate()

    if (!productionDate) {
      throw new Error('INVALID_PRODUCTION_DATE')
    }

    const alreadyExists = await EggProduction.query()
      .where('coop_id', coop.id)
      .where('production_date', productionDate)
      .first()

    if (alreadyExists) {
      throw new Error('COOP_ALREADY_HAS_EGG_PRODUCTION_ON_THIS_DATE')
    }

    return EggProduction.create({
      coopId: coop.id,
      productionDate: payload.productionDate,
      eggsQuantity: payload.eggsQuantity,
      brokenEggs: payload.brokenEggs ?? 0,
    })
  }

  public static async listByCoop(userId: number, coopId: number, filters?: EggProductionFilters) {
    const coop = await Coop.query()
      .where('id', coopId)
      .where('user_id', userId)
      .firstOrFail()

    const page = filters?.page ?? 1
    const limit = filters?.limit ?? 10

    const query = EggProduction.query()
      .where('coop_id', coop.id)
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

  public static async update(userId: number, productionId: number, payload: Partial<EggProductionDTO>) {
    const production = await EggProduction.query()
      .join('coops', 'coops.id', 'egg_productions.coop_id')
      .where('egg_productions.id', productionId)
      .where('coops.user_id', userId)
      .select('egg_productions.*')
      .firstOrFail()

    if (!production.productionDate.hasSame(DateTime.now(), 'day')) {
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
      .join('coops', 'coops.id', 'egg_productions.coop_id')
      .where('egg_productions.id', productionId)
      .where('coops.user_id', userId)
      .select('egg_productions.*')
      .firstOrFail()

    await production.delete()

    return production
  }
}