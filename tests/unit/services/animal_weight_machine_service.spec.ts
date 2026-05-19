import { test } from '@japa/runner'
import { DateTime } from 'luxon'
import Animal from '#models/animal'
import Weight from '#models/weight'
import Machine from '#models/machine'
import { AnimalService } from '#services/animal_service'
import { WeightService } from '#services/weight_service'
import { MachineService } from '#services/machine_service'
import {
  AnimalFactory,
  MachineFactory,
  UserFactory,
  WeightFactory,
} from '#database/factories/index'
import { migrateTestDatabase, useGlobalTransaction } from '#tests/helpers/database'
import { captureError } from '#tests/helpers/errors'

test.group('AnimalService', (group) => {
  group.setup(() => migrateTestDatabase())
  group.each.setup(() => useGlobalTransaction())

  test('creates an animal for a user', async ({ assert }) => {
    const user = await UserFactory.create()
    const birthDate = DateTime.now().minus({ months: 12 })

    const animal = await AnimalService.create(user.id, {
      identification: 'BOV-001',
      type: 'corte',
      breed: 'Nelore',
      birthDate,
      status: 'ativo',
    })

    assert.equal(animal.userId, user.id)
    assert.equal(animal.identification, 'BOV-001')
    assert.isTrue(animal.birthDate.hasSame(birthDate, 'day'))
  })

  test('lists only animals from the requested user', async ({ assert }) => {
    const user = await UserFactory.create()
    const otherUser = await UserFactory.create()
    const firstAnimal = await AnimalFactory.merge({ userId: user.id }).create()
    const secondAnimal = await AnimalFactory.merge({ userId: user.id }).create()
    await AnimalFactory.merge({ userId: otherUser.id }).create()

    const page = await AnimalService.list(user.id, { limit: 10 })

    assert.sameMembers(
      page.all().map((animal) => animal.id),
      [firstAnimal.id, secondAnimal.id]
    )
  })

  test('updates only an animal from the requested user', async ({ assert }) => {
    const user = await UserFactory.create()
    const animal = await AnimalFactory.merge({ userId: user.id }).create()

    const updated = await AnimalService.update(animal.id, user.id, {
      identification: 'BOV-UPDATED',
      breed: 'Angus',
    })

    assert.equal(updated.id, animal.id)
    assert.equal(updated.identification, 'BOV-UPDATED')
    assert.equal(updated.breed, 'Angus')
  })

  test('does not allow updating another user animal', async ({ assert }) => {
    const owner = await UserFactory.create()
    const otherUser = await UserFactory.create()
    const animal = await AnimalFactory.merge({
      userId: owner.id,
      identification: 'BOV-PROTECTED',
    }).create()

    const error = await captureError(() =>
      AnimalService.update(animal.id, otherUser.id, { identification: 'BOV-HACKED' })
    )
    await animal.refresh()

    assert.exists(error)
    assert.equal(animal.identification, 'BOV-PROTECTED')
  })

  test('deletes only an animal from the requested user', async ({ assert }) => {
    const user = await UserFactory.create()
    const animal = await AnimalFactory.merge({ userId: user.id }).create()

    await AnimalService.delete(animal.id, user.id)

    assert.isNull(await Animal.find(animal.id))
  })

  test('does not allow deleting another user animal', async ({ assert }) => {
    const owner = await UserFactory.create()
    const otherUser = await UserFactory.create()
    const animal = await AnimalFactory.merge({ userId: owner.id }).create()

    const error = await captureError(() => AnimalService.delete(animal.id, otherUser.id))

    assert.exists(error)
    assert.isNotNull(await Animal.find(animal.id))
  })

  test('does not allow duplicate animal identification for the same user', async ({ assert }) => {
    const user = await UserFactory.create()
    const payload = {
      identification: 'DUP-001',
      type: 'corte' as const,
      breed: 'Nelore',
      birthDate: DateTime.now().minus({ months: 12 }),
      status: 'ativo' as const,
    }

    await AnimalService.create(user.id, payload)
    const error = await captureError(() => AnimalService.create(user.id, payload))

    assert.equal(error?.message, 'ANIMAL_IDENTIFICATION_ALREADY_EXISTS')
  })

  test('allows same animal identification for different users', async ({ assert }) => {
    const firstUser = await UserFactory.create()
    const secondUser = await UserFactory.create()
    const payload = {
      identification: 'SHARED-001',
      type: 'corte' as const,
      breed: 'Nelore',
      birthDate: DateTime.now().minus({ months: 12 }),
      status: 'ativo' as const,
    }

    const firstAnimal = await AnimalService.create(firstUser.id, payload)
    const secondAnimal = await AnimalService.create(secondUser.id, payload)

    assert.equal(firstAnimal.identification, secondAnimal.identification)
    assert.notEqual(firstAnimal.userId, secondAnimal.userId)
  })
})

test.group('WeightService', (group) => {
  group.setup(() => migrateTestDatabase())
  group.each.setup(() => useGlobalTransaction())

  test('creates a weight for an animal from the requested user', async ({ assert }) => {
    const user = await UserFactory.create()
    const animal = await AnimalFactory.merge({ userId: user.id }).create()

    const result = await WeightService.create(user.id, animal.id, {
      weighingDate: DateTime.now().minus({ days: 1 }),
      weight: 300,
      notes: 'Peso inicial',
    })

    assert.equal(result.weight.animalId, animal.id)
    assert.equal(Number(result.weight.weight), 300)
    assert.isNull(result.warning)
  })

  test('does not allow creating a weight for another user animal', async ({ assert }) => {
    const owner = await UserFactory.create()
    const otherUser = await UserFactory.create()
    const animal = await AnimalFactory.merge({ userId: owner.id }).create()

    const error = await captureError(() =>
      WeightService.create(otherUser.id, animal.id, {
        weighingDate: DateTime.now().minus({ days: 1 }),
        weight: 300,
      })
    )

    assert.equal(error?.message, 'ANIMAL_DOES_NOT_EXIST_OR_NOT_BELONG_TO_A_USER')
  })

  test('lists weights only from the requested animal', async ({ assert }) => {
    const user = await UserFactory.create()
    const animal = await AnimalFactory.merge({ userId: user.id }).create()
    const otherAnimal = await AnimalFactory.merge({ userId: user.id }).create()
    const firstWeight = await WeightFactory.merge({ animalId: animal.id }).create()
    const secondWeight = await WeightFactory.merge({
      animalId: animal.id,
      weighingDate: DateTime.now().minus({ days: 2 }),
    }).create()
    await WeightFactory.merge({ animalId: otherAnimal.id }).create()

    const weights = await WeightService.listByAnimal(user.id, animal.id)

    assert.sameMembers(
      weights.map((weight) => weight.id),
      [firstWeight.id, secondWeight.id]
    )
  })

  test('does not list weights for another user animal', async ({ assert }) => {
    const owner = await UserFactory.create()
    const otherUser = await UserFactory.create()
    const animal = await AnimalFactory.merge({ userId: owner.id }).create()
    await WeightFactory.merge({ animalId: animal.id }).create()

    const error = await captureError(() => WeightService.listByAnimal(otherUser.id, animal.id))

    assert.exists(error)
  })

  test('does not allow deleting a weight linked to another user animal', async ({ assert }) => {
    const owner = await UserFactory.create()
    const otherUser = await UserFactory.create()
    const animal = await AnimalFactory.merge({ userId: owner.id }).create()
    const weight = await WeightFactory.merge({ animalId: animal.id }).create()

    const error = await captureError(() => WeightService.delete(weight.id, otherUser.id))

    assert.exists(error)
    assert.isNotNull(await Weight.find(weight.id))
  })

  test('deletes a weight linked to an animal from the requested user', async ({ assert }) => {
    const user = await UserFactory.create()
    const animal = await AnimalFactory.merge({ userId: user.id }).create()
    const weight = await WeightFactory.merge({ animalId: animal.id }).create()

    await WeightService.delete(weight.id, user.id)

    assert.isNull(await Weight.find(weight.id))
  })
})

test.group('MachineService', (group) => {
  group.setup(() => migrateTestDatabase())
  group.each.setup(() => useGlobalTransaction())

  test('creates a machine for a user with default active status', async ({ assert }) => {
    const user = await UserFactory.create()

    const machine = await MachineService.create(user.id, {
      name: 'Trator 1',
      type: 'Trator',
      serialNumber: 'SER-001',
    })

    assert.equal(machine.userId, user.id)
    assert.equal(machine.status, 'ativo')
  })

  test('lists only machines from the requested user', async ({ assert }) => {
    const user = await UserFactory.create()
    const otherUser = await UserFactory.create()
    const firstMachine = await MachineFactory.merge({ userId: user.id }).create()
    const secondMachine = await MachineFactory.merge({ userId: user.id }).create()
    await MachineFactory.merge({ userId: otherUser.id }).create()

    const page = await MachineService.list(user.id, { limit: 10 })

    assert.sameMembers(
      page.all().map((machine) => machine.id),
      [firstMachine.id, secondMachine.id]
    )
  })

  test('updates only a machine from the requested user', async ({ assert }) => {
    const user = await UserFactory.create()
    const machine = await MachineFactory.merge({ userId: user.id }).create()

    const updated = await MachineService.update(user.id, machine.id, {
      name: 'Maquina Atualizada',
    })

    assert.equal(updated.id, machine.id)
    assert.equal(updated.name, 'Maquina Atualizada')
  })

  test('does not allow updating another user machine', async ({ assert }) => {
    const owner = await UserFactory.create()
    const otherUser = await UserFactory.create()
    const machine = await MachineFactory.merge({
      userId: owner.id,
      name: 'Maquina Protegida',
    }).create()

    const error = await captureError(() =>
      MachineService.update(otherUser.id, machine.id, { name: 'Maquina Invadida' })
    )
    await machine.refresh()

    assert.exists(error)
    assert.equal(machine.name, 'Maquina Protegida')
  })

  test('deletes only a machine from the requested user', async ({ assert }) => {
    const user = await UserFactory.create()
    const machine = await MachineFactory.merge({ userId: user.id }).create()

    await MachineService.delete(user.id, machine.id)

    assert.isNull(await Machine.find(machine.id))
  })

  test('does not allow deleting another user machine', async ({ assert }) => {
    const owner = await UserFactory.create()
    const otherUser = await UserFactory.create()
    const machine = await MachineFactory.merge({ userId: owner.id }).create()

    const error = await captureError(() => MachineService.delete(otherUser.id, machine.id))

    assert.exists(error)
    assert.isNotNull(await Machine.find(machine.id))
  })
})
