// import { test } from '@japa/runner'
// import { DateTime } from 'luxon'
// import Coop from '#models/coop'
// import EggProduction from '#models/egg_production'
// import {
//   AnimalFactory,
//   CoopFactory,
//   EggProductionFactory,
//   SlaughterSettingFactory,
//   UserFactory,
//   WeightFactory,
// } from '#database/factories/index'
// import { createAuthToken } from '#tests/helpers/auth'
// import { migrateTestDatabase, useGlobalTransaction } from '#tests/helpers/database'

// test.group('Poultry and slaughter HTTP', (group) => {
//   group.setup(() => migrateTestDatabase())
//   group.each.setup(() => useGlobalTransaction())

//   test('creates a coop for the authenticated user', async ({ assert, client }) => {
//     const user = await UserFactory.create()
//     const token = await createAuthToken(user)

//     const response = await client.post('/api/v1/coops').bearerToken(token).json({
//       name: 'HTTP Galinheiro',
//       birdsQuantity: 120,
//     })

//     response.assertCreated()
//     assert.equal(response.body().userId, user.id)
//     assert.equal(response.body().status, 'ativo')
//   })

//   test('lists only authenticated user coops', async ({ assert, client }) => {
//     const user = await UserFactory.create()
//     const otherUser = await UserFactory.create()
//     const token = await createAuthToken(user)
//     const coop = await CoopFactory.merge({ userId: user.id }).create()
//     await CoopFactory.merge({ userId: otherUser.id }).create()

//     const response = await client.get('/api/v1/coops').bearerToken(token)

//     response.assertOk()
//     assert.deepEqual(
//       response.body().data.map((item: { id: number }) => item.id),
//       [coop.id]
//     )
//   })

//   test('does not allow updating another user coop over HTTP', async ({ assert, client }) => {
//     const owner = await UserFactory.create()
//     const otherUser = await UserFactory.create()
//     const token = await createAuthToken(otherUser)
//     const coop = await CoopFactory.merge({
//       userId: owner.id,
//       name: 'HTTP Protected Coop',
//     }).create()

//     const response = await client
//       .put(`/api/v1/coops/${coop.id}`)
//       .bearerToken(token)
//       .json({ name: 'HTTP Hacked Coop' })
//     await coop.refresh()

//     response.assertBadRequest()
//     assert.equal(coop.name, 'HTTP Protected Coop')
//   })

//   test('does not allow deleting another user coop over HTTP', async ({ assert, client }) => {
//     const owner = await UserFactory.create()
//     const otherUser = await UserFactory.create()
//     const token = await createAuthToken(otherUser)
//     const coop = await CoopFactory.merge({ userId: owner.id }).create()

//     const response = await client.delete(`/api/v1/coops/${coop.id}`).bearerToken(token)

//     assert.notEqual(response.status(), 200)
//     assert.isNotNull(await Coop.find(coop.id))
//   })

//   test('creates egg production for an authenticated user coop', async ({ assert, client }) => {
//     const user = await UserFactory.create()
//     const token = await createAuthToken(user)
//     const coop = await CoopFactory.merge({ userId: user.id }).create()

//     const response = await client
//       .post(`/api/v1/coops/${coop.id}/egg-productions`)
//       .bearerToken(token)
//       .json({
//         productionDate: DateTime.now().minus({ days: 1 }).toISODate(),
//         eggsQuantity: 80,
//         brokenEggs: 4,
//       })

//     response.assertCreated()
//     assert.equal(response.body().coopId, coop.id)
//     assert.equal(response.body().eggsQuantity, 80)
//   })

//   test('does not allow creating egg production for another user coop over HTTP', async ({
//     client,
//   }) => {
//     const owner = await UserFactory.create()
//     const otherUser = await UserFactory.create()
//     const token = await createAuthToken(otherUser)
//     const coop = await CoopFactory.merge({ userId: owner.id }).create()

//     const response = await client
//       .post(`/api/v1/coops/${coop.id}/egg-productions`)
//       .bearerToken(token)
//       .json({
//         productionDate: DateTime.now().minus({ days: 1 }).toISODate(),
//         eggsQuantity: 80,
//       })

//     response.assertBadRequest()
//   })

//   test('lists egg production only for authenticated user coop', async ({ assert, client }) => {
//     const user = await UserFactory.create()
//     const token = await createAuthToken(user)
//     const coop = await CoopFactory.merge({ userId: user.id }).create()
//     const otherCoop = await CoopFactory.merge({ userId: user.id }).create()
//     const production = await EggProductionFactory.merge({ coopId: coop.id }).create()
//     await EggProductionFactory.merge({ coopId: otherCoop.id }).create()

//     const response = await client.get(`/api/v1/coops/${coop.id}/egg-productions`).bearerToken(token)

//     response.assertOk()
//     assert.deepEqual(
//       response.body().data.map((item: { id: number }) => item.id),
//       [production.id]
//     )
//   })

//   test('updates authenticated user egg production over HTTP', async ({ assert, client }) => {
//     const user = await UserFactory.create()
//     const token = await createAuthToken(user)
//     const coop = await CoopFactory.merge({ userId: user.id }).create()
//     const createResponse = await client
//       .post(`/api/v1/coops/${coop.id}/egg-productions`)
//       .bearerToken(token)
//       .json({
//         productionDate: DateTime.now().toISODate(),
//         eggsQuantity: 40,
//       })

//     const response = await client
//       .put(`/api/v1/egg-productions/${createResponse.body().id}`)
//       .bearerToken(token)
//       .json({ eggsQuantity: 55 })

//     response.assertOk()
//     assert.equal(response.body().id, createResponse.body().id)
//     assert.equal(response.body().eggsQuantity, 55)
//   })

//   test('does not allow deleting another user egg production over HTTP', async ({
//     assert,
//     client,
//   }) => {
//     const owner = await UserFactory.create()
//     const otherUser = await UserFactory.create()
//     const token = await createAuthToken(otherUser)
//     const coop = await CoopFactory.merge({ userId: owner.id }).create()
//     const production = await EggProductionFactory.merge({ coopId: coop.id }).create()

//     const response = await client
//       .delete(`/api/v1/egg-productions/${production.id}`)
//       .bearerToken(token)

//     response.assertBadRequest()
//     assert.isNotNull(await EggProduction.find(production.id))
//   })

//   test('creates and fetches slaughter settings for the authenticated user', async ({
//     assert,
//     client,
//   }) => {
//     const user = await UserFactory.create()
//     const token = await createAuthToken(user)

//     const createResponse = await client.post('/api/v1/slaughter/settings').bearerToken(token).json({
//       targetWeight: 450,
//       minimumAgeMonths: 24,
//       dailyGain: 1.2,
//     })
//     const showResponse = await client.get('/api/v1/slaughter/settings').bearerToken(token)

//     createResponse.assertCreated()
//     showResponse.assertOk()
//     assert.equal(showResponse.body().userId, user.id)
//     assert.equal(Number(showResponse.body().targetWeight), 450)
//   })

//   test('does not expose another user slaughter settings over HTTP', async ({ assert, client }) => {
//     const user = await UserFactory.create()
//     const otherUser = await UserFactory.create()
//     const token = await createAuthToken(user)
//     await SlaughterSettingFactory.merge({ userId: otherUser.id }).create()

//     const response = await client.get('/api/v1/slaughter/settings').bearerToken(token)

//     response.assertOk()
//     assert.deepEqual(response.body(), {})
//   })

//   test('returns slaughter estimate only for authenticated user animal', async ({
//     assert,
//     client,
//   }) => {
//     const user = await UserFactory.create()
//     const token = await createAuthToken(user)
//     const animal = await AnimalFactory.merge({
//       userId: user.id,
//       type: 'corte',
//       birthDate: DateTime.now().minus({ months: 30 }),
//     }).create()
//     await SlaughterSettingFactory.merge({ userId: user.id }).create()
//     await WeightFactory.merge({ animalId: animal.id, weight: 430 }).create()

//     const response = await client
//       .get(`/api/v1/animals/${animal.id}/slaughter-estimate`)
//       .bearerToken(token)

//     response.assertOk()
//     assert.equal(response.body().animalId, animal.id)
//   })

//   test('does not estimate slaughter for another user animal over HTTP', async ({ client }) => {
//     const owner = await UserFactory.create()
//     const otherUser = await UserFactory.create()
//     const token = await createAuthToken(otherUser)
//     const animal = await AnimalFactory.merge({ userId: owner.id, type: 'corte' }).create()
//     await SlaughterSettingFactory.merge({ userId: otherUser.id }).create()
//     await WeightFactory.merge({ animalId: animal.id }).create()

//     const response = await client
//       .get(`/api/v1/animals/${animal.id}/slaughter-estimate`)
//       .bearerToken(token)

//     response.assertBadRequest()
//   })
// })
