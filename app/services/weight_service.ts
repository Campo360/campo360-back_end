import Animal from '#models/animal'
import Weight from '#models/weight'
import { DateTime } from 'luxon'

type WeightDTO = {
  weighingDate: DateTime
  weight: number
  notes?: string
}

export class WeightService {
  public static async create(userId: number, animalId: number, payload: WeightDTO) {
    const animal = await Animal.query().where('id', animalId).where('user_id', userId).first()

    if (!animal) {
      throw new Error('ANIMAL_DOES_NOT_EXIST_OR_NOT_BELONG_TO_A_USER')
    }

    if (payload.weight <= 0) {
      throw new Error('WEIGHT_MUST_BE_GREATER_THAN_ZERO')
    }

    if (payload.weighingDate > DateTime.now()) {
      throw new Error('WEIGHING_DATE_CANNOT_BE_IN_THE_FUTURE')
    }

    const weighingDate = payload.weighingDate.toSQLDate()

    if (!weighingDate) {
      throw new Error('INVALID_WEIGHING_DATE')
    }

    const startOfMonth = payload.weighingDate.startOf('month').toSQLDate()!
    const endOfMonth = payload.weighingDate.endOf('month').toSQLDate()!

    const alreadyHasWeightInMonth = await Weight.query()
      .where('animal_id', animal.id)
      .whereBetween('weighing_date', [startOfMonth, endOfMonth])
      .first()

    if (alreadyHasWeightInMonth) {
      throw new Error('ANIMAL_ALREADY_HAS_WEIGHT_IN_THIS_MONTH')
    }

    const lastWeight = await this.findLastWeight(animal.id)

    let warning: string | null = null

    if (lastWeight && payload.weight < Number(lastWeight.weight) * 0.8) {
      warning = 'WEIGHT_DECREASED_MORE_THAN_20_PERCENT'
    }

    const weight = await Weight.create({
      animalId: animal.id,
      weighingDate: payload.weighingDate,
      weight: payload.weight,
      notes: payload.notes,
    })

    return { weight, warning }
  }

  public static async update(
    userId: number,
    weightId: number,
    payload: Partial<WeightDTO>
  ) {
    const weight = await Weight.query()
      .join('animals', 'animals.id', 'weights.animal_id')
      .where('weights.id', weightId)
      .where('animals.user_id', userId)
      .select('weights.*')
      .firstOrFail()

    if (payload.weight !== undefined && payload.weight <= 0) {
      throw new Error('WEIGHT_MUST_BE_GREATER_THAN_ZERO')
    }

    if (payload.weighingDate !== undefined) {
      if (payload.weighingDate > DateTime.now()) {
        throw new Error('WEIGHING_DATE_CANNOT_BE_IN_THE_FUTURE')
      }

      const startOfMonth = payload.weighingDate.startOf('month').toSQLDate()!
      const endOfMonth = payload.weighingDate.endOf('month').toSQLDate()!

      const conflict = await Weight.query()
        .where('animal_id', weight.animalId)
        .whereBetween('weighing_date', [startOfMonth, endOfMonth])
        .whereNot('id', weightId)
        .first()

      if (conflict) {
        throw new Error('ANIMAL_ALREADY_HAS_WEIGHT_IN_THIS_MONTH')
      }
    }

    if (payload.weighingDate) weight.weighingDate = payload.weighingDate
    if (payload.weight !== undefined) weight.weight = payload.weight
    if (payload.notes !== undefined) weight.notes = payload.notes
    await weight.save()

    return weight
  }

  public static async listByAnimal(userId: number, animalId: number) {
    const animal = await Animal.query().where('id', animalId).where('user_id', userId).firstOrFail()

    return Weight.query().where('animal_id', animal.id).orderBy('weighing_date', 'desc')
  }

  public static async findLastWeight(animalId: number) {
    return Weight.query().where('animal_id', animalId).orderBy('weighing_date', 'desc').first()
  }

  public static async findPreviousWeight(animalId: number) {
    return Weight.query()
      .where('animal_id', animalId)
      .orderBy('weighing_date', 'desc')
      .offset(1)
      .first()
  }

  public static async delete(id: number, userId: number) {
    const weight = await Weight.query()
      .join('animals', 'animals.id', 'weights.animal_id')
      .where('weights.id', id)
      .where('animals.user_id', userId)
      .select('weights.*')
      .firstOrFail()

    await weight.delete()

    return weight
  }
}
