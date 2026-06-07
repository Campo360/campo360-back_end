import MilkProduction from '#models/milk_production'
import Animal from '#models/animal'
import { DateTime } from 'luxon'

type MilkProductionDTO = {
  productionDate: string
  litersQuantity: number
  observations?: string
}

type MilkProductionFilters = {
  date?: string
  startDate?: string
  endDate?: string
  page?: number
  limit?: number
}

export class MilkProductionService {
  public static async create(userId: number, animalId: number, payload: MilkProductionDTO) {
    const animal = await Animal.query()
      .where('id', animalId)
      .where('user_id', userId)
      .firstOrFail()

    if (animal.type !== 'leite') {
      throw new Error('ANIMAL_MUST_BE_OF_TYPE_LEITE')
    }

    if (payload.litersQuantity < 0) {
      throw new Error('LITERS_QUANTITY_CANNOT_BE_NEGATIVE')
    }

    if (payload.productionDate > DateTime.now().toSQLDate()!) {
      throw new Error('PRODUCTION_DATE_CANNOT_BE_IN_THE_FUTURE')
    }

    const alreadyExists = await MilkProduction.query()
      .where('animal_id', animal.id)
      .where('production_date', payload.productionDate)
      .first()

    if (alreadyExists) {
      throw new Error('ANIMAL_ALREADY_HAS_MILK_PRODUCTION_ON_THIS_DATE')
    }

    return MilkProduction.create({
      animalId: animal.id,
      productionDate: payload.productionDate,
      litersQuantity: payload.litersQuantity,
      observations: payload.observations ?? null,
    })
  }

  public static async listAll(userId: number, filters?: MilkProductionFilters) {
    const page = filters?.page ?? 1
    const limit = filters?.limit ?? 50

    const query = MilkProduction.query()
      .join('animals', 'animals.id', 'milk_productions.animal_id')
      .where('animals.user_id', userId)
      .select('milk_productions.*')
      .orderBy('production_date', 'desc')

    if (filters?.date) query.where('milk_productions.production_date', filters.date)
    if (filters?.startDate) query.where('milk_productions.production_date', '>=', filters.startDate)
    if (filters?.endDate) query.where('milk_productions.production_date', '<=', filters.endDate)

    return query.paginate(page, limit)
  }

  public static async listByAnimal(
    userId: number,
    animalId: number,
    filters?: MilkProductionFilters
  ) {
    await Animal.query().where('id', animalId).where('user_id', userId).firstOrFail()

    const page = filters?.page ?? 1
    const limit = filters?.limit ?? 10

    const query = MilkProduction.query()
      .where('animal_id', animalId)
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
    payload: Partial<MilkProductionDTO>
  ) {
    const production = await MilkProduction.query()
      .join('animals', 'animals.id', 'milk_productions.animal_id')
      .where('milk_productions.id', productionId)
      .where('animals.user_id', userId)
      .select('milk_productions.*')
      .firstOrFail()

    if (production.productionDate !== DateTime.now().toSQLDate()) {
      throw new Error('ONLY_TODAY_PRODUCTION_CAN_BE_UPDATED')
    }

    if (payload.litersQuantity !== undefined && payload.litersQuantity < 0) {
      throw new Error('LITERS_QUANTITY_CANNOT_BE_NEGATIVE')
    }

    production.merge(payload)

    await production.save()

    return production
  }

  public static async delete(userId: number, productionId: number) {
    const production = await MilkProduction.query()
      .join('animals', 'animals.id', 'milk_productions.animal_id')
      .where('milk_productions.id', productionId)
      .where('animals.user_id', userId)
      .select('milk_productions.*')
      .firstOrFail()

    await production.delete()

    return production
  }
}
