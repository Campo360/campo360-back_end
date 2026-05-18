import crypto from 'node:crypto'
import factory from '@adonisjs/lucid/factories'
import { DateTime } from 'luxon'
import User from '#models/user'
import Culture from '#models/culture'
import Loss from '#models/loss'
import Animal from '#models/animal'
import Weight from '#models/weight'
import Machine from '#models/machine'
import Coop from '#models/coop'
import EggProduction from '#models/egg_production'
import SlaughterSetting from '#models/slaughter_setting'

let sequence = 0

function unique(prefix: string): string {
  sequence += 1
  return `${prefix}-${Date.now()}-${sequence}-${crypto.randomUUID().slice(0, 8)}`
}

export const UserFactory = factory
  .define(User, () => {
    const emailKey = unique('user')

    return {
      fullName: 'Campo Test User',
      email: `${emailKey}@example.com`,
      password: 'Password123456',
      profileType: 1,
      city: 'Campinas',
      state: 'SP',
    }
  })
  .build()

export const CultureFactory = factory
  .define(Culture, () => ({
    userId: 1,
    cultureName: unique('culture'),
    area: 10,
    plantingDate: DateTime.now().minus({ days: 15 }),
    harvestDays: 90,
    status: 'ativa' as const,
  }))
  .relation('user', () => UserFactory)
  .build()

export const LossFactory = factory
  .define(Loss, () => ({
    cultureId: 1,
    lossDate: DateTime.now().minus({ days: 1 }),
    quantity: 3,
    cause: 'pragas' as const,
    unit: 'kg' as const,
    observations: 'Perda registrada em teste',
  }))
  .relation('culture', () => CultureFactory)
  .build()

export const AnimalFactory = factory
  .define(Animal, () => ({
    userId: 1,
    identification: unique('animal'),
    type: 'corte' as const,
    breed: 'Nelore',
    birth_date: DateTime.now().minus({ months: 18 }),
    status: 'ativo' as const,
  }))
  .relation('user', () => UserFactory)
  .build()

export const WeightFactory = factory
  .define(Weight, () => ({
    animalId: 1,
    weighingDate: DateTime.now().minus({ days: 1 }),
    weight: 250,
    notes: 'Pesagem registrada em teste',
  }))
  .relation('animal', () => AnimalFactory)
  .build()

export const MachineFactory = factory
  .define(Machine, () => ({
    userId: 1,
    name: unique('machine'),
    type: 'Trator',
    manufacturer: 'Fabricante teste',
    year: 2024,
    serialNumber: unique('serial'),
    status: 'ativo' as const,
  }))
  .relation('user', () => UserFactory)
  .build()

export const CoopFactory = factory
  .define(Coop, () => ({
    userId: 1,
    name: unique('coop'),
    birdsQuantity: 50,
    status: 'ativo' as const,
  }))
  .relation('user', () => UserFactory)
  .build()

export const EggProductionFactory = factory
  .define(EggProduction, () => ({
    coopId: 1,
    productionDate: DateTime.now().minus({ days: 1 }),
    eggsQuantity: 40,
    brokenEggs: 2,
  }))
  .relation('coops', () => CoopFactory)
  .build()

export const SlaughterSettingFactory = factory
  .define(SlaughterSetting, () => ({
    userId: 1,
    targetWeight: 450,
    minimumAgeMonths: 24,
    dailyGain: 1.2,
  }))
  .relation('user', () => UserFactory)
  .build()
