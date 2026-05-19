import { test } from '@japa/runner'
import { captureError } from '#tests/helpers/errors'
import { createAnimalValidator, updateAnimalValidator } from '../../../validators/animal.js'
import { createCoopValidator, updateCoopValidator } from '../../../validators/coop.js'
import { createCultureValidator, updateCultureValidator } from '../../../validators/culture.js'
import {
  createEggProductionValidator,
  updateEggProductionValidator,
} from '../../../validators/egg_production.js'
import { createLossValidator } from '../../../validators/loss.js'
import { createMachineValidator, updateMachineValidator } from '../../../validators/machine.js'
import {
  createSlaughterSettingValidator,
  updateSlaughterSettingValidator,
} from '../../../validators/slaughter_setting.js'
import { createUserValidator, updateUserValidator } from '../../../validators/user.js'
import { createWeightValidator } from '../../../validators/weight.js'

test.group('Validators', () => {
  test('validates user creation payload', async ({ assert }) => {
    const payload = {
      full_name: 'Maria Silva',
      email: 'maria@example.com',
      password: 'Password12345',
      profile_type: 1,
      city: 'Curitiba',
      state: 'PR',
    }

    const validated = await createUserValidator.validate(payload)

    assert.equal(validated.email, payload.email)
  })

  test('rejects weak user password', async ({ assert }) => {
    const payload = {
      full_name: 'Maria Silva',
      email: 'maria@example.com',
      password: 'password',
      profile_type: 1,
      city: 'Curitiba',
      state: 'PR',
    }

    const error = await captureError(() => createUserValidator.validate(payload))

    assert.exists(error)
  })

  test('validates current user update payload contract', async ({ assert }) => {
    const payload = {
      full_name: 'Maria Silva',
      email: 'maria@example.com',
      password: 'Password12345',
      profile_type: 1,
    }

    const validated = await updateUserValidator.validate(payload)

    assert.equal(validated.email, payload.email)
  })

  test('validates culture creation payload', async ({ assert }) => {
    const payload = {
      cultureName: 'Milho',
      area: 12,
      plantingDate: '2026-01-10',
      harvestDays: 120,
      status: 'ativa',
    }

    const validated = await createCultureValidator.validate(payload)

    assert.equal(validated.cultureName, payload.cultureName)
  })

  test('rejects invalid culture status', async ({ assert }) => {
    const error = await captureError(() =>
      createCultureValidator.validate({
        cultureName: 'Milho',
        area: 12,
        plantingDate: '2026-01-10',
        harvestDays: 120,
        status: 'desconhecida',
      })
    )

    assert.exists(error)
  })

  test('allows partial culture update payload', async ({ assert }) => {
    const validated = await updateCultureValidator.validate({ area: 15 })

    assert.equal(validated.area, 15)
  })

  test('validates loss creation payload', async ({ assert }) => {
    const payload = {
      cultureId: 1,
      lossDate: '2026-01-10',
      quantity: 3,
      cause: 'clima',
      unit: 'kg',
      observations: 'Chuva',
    }

    const validated = await createLossValidator.validate(payload)

    assert.equal(validated.quantity, payload.quantity)
  })

  test('rejects future loss date', async ({ assert }) => {
    const error = await captureError(() =>
      createLossValidator.validate({
        cultureId: 1,
        lossDate: '2099-01-10',
        quantity: 3,
        cause: 'clima',
        unit: 'kg',
      })
    )

    assert.exists(error)
  })

  test('validates animal creation payload', async ({ assert }) => {
    const payload = {
      identification: 'BOV-001',
      type: 'corte',
      breed: 'Nelore',
      birthDate: '2025-01-10',
      status: 'ativo',
    }

    const validated = await createAnimalValidator.validate(payload)

    assert.equal(validated.identification, payload.identification)
  })

  test('rejects invalid animal type', async ({ assert }) => {
    const error = await captureError(() =>
      createAnimalValidator.validate({
        identification: 'BOV-001',
        type: 'ovino',
        breed: 'Nelore',
        birthDate: '2025-01-10',
        status: 'ativo',
      })
    )

    assert.exists(error)
  })

  test('allows partial animal update payload', async ({ assert }) => {
    const validated = await updateAnimalValidator.validate({ status: 'vendido' })

    assert.equal(validated.status, 'vendido')
  })

  test('validates weight creation payload', async ({ assert }) => {
    const payload = {
      weighingDate: '2026-01-10',
      weight: 320,
      notes: 'Pesagem mensal',
    }

    const validated = await createWeightValidator.validate(payload)

    assert.equal(validated.weight, payload.weight)
  })

  test('rejects non-positive weight', async ({ assert }) => {
    const error = await captureError(() =>
      createWeightValidator.validate({
        weighingDate: '2026-01-10',
        weight: 0,
      })
    )

    assert.exists(error)
  })

  test('validates machine creation payload', async ({ assert }) => {
    const payload = {
      name: 'Trator',
      type: 'Trator',
      manufacturer: 'John Deere',
      year: 2020,
      serialNumber: 'TR-123',
      status: 'ativo',
    }

    const validated = await createMachineValidator.validate(payload)

    assert.equal(validated.serialNumber, payload.serialNumber)
  })

  test('rejects machine year after current year', async ({ assert }) => {
    const error = await captureError(() =>
      createMachineValidator.validate({
        name: 'Trator',
        type: 'Trator',
        year: new Date().getFullYear() + 1,
        serialNumber: 'TR-123',
      })
    )

    assert.exists(error)
  })

  test('allows partial machine update payload', async ({ assert }) => {
    const validated = await updateMachineValidator.validate({ status: 'manutencao' })

    assert.equal(validated.status, 'manutencao')
  })

  test('validates coop creation payload', async ({ assert }) => {
    const payload = {
      name: 'Galinheiro A',
      birdsQuantity: 120,
      status: 'ativo',
    }

    const validated = await createCoopValidator.validate(payload)

    assert.equal(validated.birdsQuantity, payload.birdsQuantity)
  })

  test('rejects negative coop birds quantity', async ({ assert }) => {
    const error = await captureError(() =>
      createCoopValidator.validate({
        name: 'Galinheiro A',
        birdsQuantity: -1,
      })
    )

    assert.exists(error)
  })

  test('allows partial coop update payload', async ({ assert }) => {
    const validated = await updateCoopValidator.validate({ birdsQuantity: 30 })

    assert.equal(validated.birdsQuantity, 30)
  })

  test('validates egg production creation payload', async ({ assert }) => {
    const payload = {
      productionDate: '2026-01-10',
      eggsQuantity: 80,
      brokenEggs: 2,
    }

    const validated = await createEggProductionValidator.validate(payload)

    assert.equal(validated.eggsQuantity, payload.eggsQuantity)
  })

  test('rejects negative egg quantity', async ({ assert }) => {
    const error = await captureError(() =>
      createEggProductionValidator.validate({
        productionDate: '2026-01-10',
        eggsQuantity: -1,
      })
    )

    assert.exists(error)
  })

  test('allows partial egg production update payload', async ({ assert }) => {
    const validated = await updateEggProductionValidator.validate({ brokenEggs: 1 })

    assert.equal(validated.brokenEggs, 1)
  })

  test('validates slaughter setting creation payload', async ({ assert }) => {
    const payload = {
      targetWeight: 450,
      minimumAgeMonths: 18,
      dailyGain: 0.8,
    }

    const validated = await createSlaughterSettingValidator.validate(payload)

    assert.equal(validated.targetWeight, payload.targetWeight)
  })

  test('rejects slaughter setting minimum age below one month', async ({ assert }) => {
    const error = await captureError(() =>
      createSlaughterSettingValidator.validate({
        targetWeight: 450,
        minimumAgeMonths: 0,
        dailyGain: 0.8,
      })
    )

    assert.exists(error)
  })

  test('allows partial slaughter setting update payload', async ({ assert }) => {
    const validated = await updateSlaughterSettingValidator.validate({ dailyGain: 1 })

    assert.equal(validated.dailyGain, 1)
  })
})
