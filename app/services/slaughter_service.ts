import Animal from '#models/animal'
import SlaughterSetting from '#models/slaughter_setting'
import { DateTime } from 'luxon'
import { WeightService } from './weight_service.js'

type SlaughterDTO = {
  targetWeight: number
  minimumAgeMonths: number
  dailyGain: number
}

type UpdateSlaughterDTO = Partial<SlaughterDTO>

export class SlaughterService {
  public static async getSettings(userId: number) {
    return SlaughterSetting.query()
      .where('user_id', userId)
      .first()
  }

  public static async updateSettings(userId: number, payload: UpdateSlaughterDTO) {
    let settings = await SlaughterSetting.query()
      .where('user_id', userId)
      .first()

    if (!settings) {
      return SlaughterSetting.create({
        userId,
        ...payload,
      })
    }

    settings.merge(payload)

    await settings.save()

    return settings
  }

  public static async estimateForAnimal(userId: number, animalId: number) {
    const animal = await Animal.query()
      .where('id', animalId)
      .where('user_id', userId)
      .firstOrFail()

    if (animal.type !== 'corte') {
      throw new Error('ONLY_BEEF_CATTLE_CAN_BE_ESTIMATED')
    }

    const settings = await this.getSettings(userId)

    if (!settings) {
      throw new Error('SLAUGHTER_SETTINGS_NOT_FOUND')
    }

    if (Number(settings.dailyGain) <= 0) {
      throw new Error('DAILY_GAIN_MUST_BE_GREATER_THAN_ZERO')
    }

    const lastWeight = await WeightService.findLastWeight(animal.id)

    if (!lastWeight) {
      throw new Error('ANIMAL_HAS_NO_WEIGHT_HISTORY')
    }

    const currentWeight = Number(lastWeight.weight)
    const targetWeight = Number(settings.targetWeight)
    const minimumAgeMonths = Number(settings.minimumAgeMonths)
    const dailyGain = Number(settings.dailyGain)

    const remainingWeight = Math.max(targetWeight - currentWeight, 0)
    const daysRemaining = Math.ceil(remainingWeight / dailyGain)

    const estimatedDate = DateTime.now().plus({
      days: daysRemaining,
    })

    const ageInMonths = Math.floor(
      DateTime.now().diff(animal.birth_date, 'months').months
    )

    const status = this.calculateStatus({
      currentWeight,
      targetWeight,
      ageInMonths,
      minimumAgeMonths,
      daysRemaining,
    })

    return {
      animalId: animal.id,
      currentWeight,
      targetWeight,
      remainingWeight,
      daysRemaining,
      estimatedDate,
      ageInMonths,
      minimumAgeMonths,
      status,
    }
  }

  public static async estimateForAll(userId: number) {
    const animals = await Animal.query()
      .where('user_id', userId)
      .where('type', 'corte')

    return Promise.all(
      animals.map((animal) => this.estimateForAnimal(userId, animal.id))
    )
  }

  private static calculateStatus(data: {
    currentWeight: number
    targetWeight: number
    ageInMonths: number
    minimumAgeMonths: number
    daysRemaining: number
  }) {
    const reachedWeight = data.currentWeight >= data.targetWeight
    const reachedAge = data.ageInMonths >= data.minimumAgeMonths

    if (reachedWeight && reachedAge) {
      return 'pronto'
    }

    if (data.daysRemaining <= 30) {
      return 'proximo'
    }

    return 'distante'
  }
}