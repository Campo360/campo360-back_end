import { test } from '@japa/runner'
import { DateTime } from 'luxon'
import Animal from '#models/animal'
import Machine from '#models/machine'
import Weight from '#models/weight'
import {
  AnimalFactory,
  MachineFactory,
  UserFactory,
  WeightFactory,
} from '#database/factories/index'
import { createAuthToken } from '#tests/helpers/auth'
import { migrateTestDatabase, useGlobalTransaction } from '#tests/helpers/database'

test.group('Livestock and machine HTTP', (group) => {
  group.setup(() => migrateTestDatabase())
  group.each.setup(() => useGlobalTransaction())

  test('creates an animal for the authenticated user', async ({ assert, client }) => {
    const user = await UserFactory.create()
    const token = await createAuthToken(user)

    const response = await client
      .post('/api/v1/animals')
      .bearerToken(token)
      .json({
        identification: 'HTTP-BOV-001',
        type: 'corte',
        breed: 'Nelore',
        birthDate: DateTime.now().minus({ months: 18 }).toISODate(),
        status: 'ativo',
      })

    response.assertCreated()
    assert.equal(response.body().userId, user.id)
    assert.equal(response.body().identification, 'HTTP-BOV-001')
  })

  test('lists only authenticated user animals', async ({ assert, client }) => {
    const user = await UserFactory.create()
    const otherUser = await UserFactory.create()
    const token = await createAuthToken(user)
    const firstAnimal = await AnimalFactory.merge({ userId: user.id }).create()
    const secondAnimal = await AnimalFactory.merge({ userId: user.id }).create()
    await AnimalFactory.merge({ userId: otherUser.id }).create()

    const response = await client.get('/api/v1/animals').bearerToken(token)

    response.assertOk()
    assert.sameMembers(
      response.body().data.map((animal: { id: number }) => animal.id),
      [firstAnimal.id, secondAnimal.id]
    )
  })

  test('does not allow updating another user animal over HTTP', async ({ assert, client }) => {
    const owner = await UserFactory.create()
    const otherUser = await UserFactory.create()
    const token = await createAuthToken(otherUser)
    const animal = await AnimalFactory.merge({
      userId: owner.id,
      identification: 'HTTP-PROTECTED-ANIMAL',
    }).create()

    const response = await client
      .put(`/api/v1/animals/${animal.id}`)
      .bearerToken(token)
      .json({ identification: 'HTTP-HACKED-ANIMAL' })
    await animal.refresh()

    assert.notEqual(response.status(), 200)
    assert.equal(animal.identification, 'HTTP-PROTECTED-ANIMAL')
  })

  test('does not allow deleting another user animal over HTTP', async ({ assert, client }) => {
    const owner = await UserFactory.create()
    const otherUser = await UserFactory.create()
    const token = await createAuthToken(otherUser)
    const animal = await AnimalFactory.merge({ userId: owner.id }).create()

    const response = await client.delete(`/api/v1/animals/${animal.id}`).bearerToken(token)

    assert.notEqual(response.status(), 200)
    assert.isNotNull(await Animal.find(animal.id))
  })

  test('creates a weight for an authenticated user animal', async ({ assert, client }) => {
    const user = await UserFactory.create()
    const token = await createAuthToken(user)
    const animal = await AnimalFactory.merge({ userId: user.id }).create()

    const response = await client
      .post(`/api/v1/animals/${animal.id}/weights`)
      .bearerToken(token)
      .json({
        weighingDate: DateTime.now().minus({ days: 1 }).toISODate(),
        weight: 320,
        notes: 'HTTP weight',
      })

    response.assertCreated()
    assert.equal(response.body().weight.animalId, animal.id)
    assert.equal(Number(response.body().weight.weight), 320)
  })

  test('does not allow creating a weight for another user animal over HTTP', async ({ client }) => {
    const owner = await UserFactory.create()
    const otherUser = await UserFactory.create()
    const token = await createAuthToken(otherUser)
    const animal = await AnimalFactory.merge({ userId: owner.id }).create()

    const response = await client
      .post(`/api/v1/animals/${animal.id}/weights`)
      .bearerToken(token)
      .json({
        weighingDate: DateTime.now().minus({ days: 1 }).toISODate(),
        weight: 320,
      })

    response.assertBadRequest()
  })

  test('lists only weights for an authenticated user animal', async ({ assert, client }) => {
    const user = await UserFactory.create()
    const token = await createAuthToken(user)
    const animal = await AnimalFactory.merge({ userId: user.id }).create()
    const otherAnimal = await AnimalFactory.merge({ userId: user.id }).create()
    const weight = await WeightFactory.merge({ animalId: animal.id }).create()
    await WeightFactory.merge({ animalId: otherAnimal.id }).create()

    const response = await client.get(`/api/v1/animals/${animal.id}/weights`).bearerToken(token)

    response.assertOk()
    assert.deepEqual(
      response.body().map((item: { id: number }) => item.id),
      [weight.id]
    )
  })

  test('does not allow deleting a weight from another user animal over HTTP', async ({
    assert,
    client,
  }) => {
    const owner = await UserFactory.create()
    const otherUser = await UserFactory.create()
    const token = await createAuthToken(otherUser)
    const animal = await AnimalFactory.merge({ userId: owner.id }).create()
    const weight = await WeightFactory.merge({ animalId: animal.id }).create()

    const response = await client
      .delete(`/api/v1/animals/${animal.id}/weights/${weight.id}`)
      .bearerToken(token)

    response.assertBadRequest()
    assert.isNotNull(await Weight.find(weight.id))
  })

  test('creates a machine for the authenticated user', async ({ assert, client }) => {
    const user = await UserFactory.create()
    const token = await createAuthToken(user)

    const response = await client.post('/api/v1/machines').bearerToken(token).json({
      name: 'HTTP Trator',
      type: 'Trator',
      serialNumber: 'HTTP-SERIAL-001',
    })

    response.assertCreated()
    assert.equal(response.body().userId, user.id)
    assert.equal(response.body().status, 'ativo')
  })

  test('lists only authenticated user machines', async ({ assert, client }) => {
    const user = await UserFactory.create()
    const otherUser = await UserFactory.create()
    const token = await createAuthToken(user)
    const machine = await MachineFactory.merge({ userId: user.id }).create()
    await MachineFactory.merge({ userId: otherUser.id }).create()

    const response = await client.get('/api/v1/machines').bearerToken(token)

    response.assertOk()
    assert.deepEqual(
      response.body().data.map((item: { id: number }) => item.id),
      [machine.id]
    )
  })

  test('does not allow updating another user machine over HTTP', async ({ assert, client }) => {
    const owner = await UserFactory.create()
    const otherUser = await UserFactory.create()
    const token = await createAuthToken(otherUser)
    const machine = await MachineFactory.merge({
      userId: owner.id,
      name: 'HTTP Protected Machine',
    }).create()

    const response = await client
      .put(`/api/v1/machines/${machine.id}`)
      .bearerToken(token)
      .json({ name: 'HTTP Hacked Machine' })
    await machine.refresh()

    response.assertBadRequest()
    assert.equal(machine.name, 'HTTP Protected Machine')
  })

  test('does not allow deleting another user machine over HTTP', async ({ assert, client }) => {
    const owner = await UserFactory.create()
    const otherUser = await UserFactory.create()
    const token = await createAuthToken(otherUser)
    const machine = await MachineFactory.merge({ userId: owner.id }).create()

    const response = await client.delete(`/api/v1/machines/${machine.id}`).bearerToken(token)

    assert.notEqual(response.status(), 200)
    assert.isNotNull(await Machine.find(machine.id))
  })
})
