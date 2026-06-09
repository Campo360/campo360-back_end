// import { test } from '@japa/runner'
// import { DateTime } from 'luxon'
// import Culture from '#models/culture'
// import {
//   AnimalFactory,
//   CoopFactory,
//   CultureFactory,
//   EggProductionFactory,
//   LossFactory,
//   MachineFactory,
//   UserFactory,
// } from '#database/factories/index'
// import { migrateTestDatabase, useGlobalTransaction } from '#tests/helpers/database'
// import { createAuthToken } from '#tests/helpers/auth'

// test.group('HTTP user data isolation', (group) => {
//   group.setup(() => migrateTestDatabase())
//   group.each.setup(() => useGlobalTransaction())

//   test('returns only authenticated user cultures', async ({ assert, client }) => {
//     const user = await UserFactory.create()
//     const otherUser = await UserFactory.create()
//     const token = await createAuthToken(user)
//     const firstCulture = await CultureFactory.merge({ userId: user.id }).create()
//     const secondCulture = await CultureFactory.merge({ userId: user.id }).create()
//     await CultureFactory.merge({ userId: otherUser.id }).create()

//     const response = await client.get('/api/v1/cultures').bearerToken(token)

//     response.assertOk()
//     assert.sameMembers(
//       response.body().data.map((culture: { id: number }) => culture.id),
//       [firstCulture.id, secondCulture.id]
//     )
//   })

//   test('does not allow updating another user culture over HTTP', async ({ assert, client }) => {
//     const owner = await UserFactory.create()
//     const otherUser = await UserFactory.create()
//     const token = await createAuthToken(otherUser)
//     const culture = await CultureFactory.merge({
//       userId: owner.id,
//       cultureName: 'HTTP Protected Culture',
//     }).create()

//     const response = await client
//       .put(`/api/v1/cultures/${culture.id}`)
//       .bearerToken(token)
//       .json({ cultureName: 'HTTP Hacked Culture' })
//     await culture.refresh()

//     assert.notEqual(response.status(), 200)
//     assert.equal(culture.cultureName, 'HTTP Protected Culture')
//   })

//   test('does not allow deleting another user culture over HTTP', async ({ assert, client }) => {
//     const owner = await UserFactory.create()
//     const otherUser = await UserFactory.create()
//     const token = await createAuthToken(otherUser)
//     const culture = await CultureFactory.merge({ userId: owner.id }).create()

//     const response = await client.delete(`/api/v1/cultures/${culture.id}`).bearerToken(token)

//     assert.notEqual(response.status(), 200)
//     assert.isNotNull(await Culture.find(culture.id))
//   })

//   test('does not allow creating a loss for another user culture over HTTP', async ({ client }) => {
//     const owner = await UserFactory.create()
//     const otherUser = await UserFactory.create()
//     const token = await createAuthToken(otherUser)
//     const culture = await CultureFactory.merge({ userId: owner.id }).create()

//     const response = await client
//       .post(`/api/v1/cultures/${culture.id}/losses`)
//       .bearerToken(token)
//       .json({
//         lossDate: DateTime.now().minus({ days: 1 }).toISODate(),
//         quantity: 4,
//         cause: 'clima',
//         unit: 'kg',
//       })

//     response.assertBadRequest()
//   })

//   test('lists only losses from authenticated user culture over HTTP', async ({
//     assert,
//     client,
//   }) => {
//     const user = await UserFactory.create()
//     const otherUser = await UserFactory.create()
//     const token = await createAuthToken(user)
//     const culture = await CultureFactory.merge({ userId: user.id }).create()
//     const otherCulture = await CultureFactory.merge({ userId: otherUser.id }).create()
//     const loss = await LossFactory.merge({ cultureId: culture.id }).create()
//     await LossFactory.merge({ cultureId: otherCulture.id }).create()

//     const response = await client.get(`/api/v1/cultures/${culture.id}/losses`).bearerToken(token)

//     response.assertOk()
//     assert.deepEqual(
//       response.body().map((item: { id: number }) => item.id),
//       [loss.id]
//     )
//   })

//   test('dashboard aggregates only authenticated user records over HTTP', async ({
//     assert,
//     client,
//   }) => {
//     const user = await UserFactory.create()
//     const otherUser = await UserFactory.create()
//     const token = await createAuthToken(user)
//     const culture = await CultureFactory.merge({ userId: user.id, status: 'ativa' }).create()
//     const otherCulture = await CultureFactory.merge({
//       userId: otherUser.id,
//       status: 'ativa',
//     }).create()
//     const coop = await CoopFactory.merge({ userId: user.id }).create()
//     const otherCoop = await CoopFactory.merge({ userId: otherUser.id }).create()

//     await AnimalFactory.merge({ userId: user.id, type: 'leite', status: 'ativo' }).create()
//     await AnimalFactory.merge({ userId: otherUser.id, type: 'leite', status: 'ativo' }).create()
//     await MachineFactory.merge({ userId: user.id, status: 'ativo' }).create()
//     await MachineFactory.merge({ userId: otherUser.id, status: 'ativo' }).create()
//     await EggProductionFactory.merge({
//       coopId: coop.id,
//       productionDate: DateTime.now(),
//       eggsQuantity: 30,
//     }).create()
//     await EggProductionFactory.merge({
//       coopId: otherCoop.id,
//       productionDate: DateTime.now(),
//       eggsQuantity: 200,
//     }).create()
//     await LossFactory.merge({ cultureId: culture.id }).create()
//     await LossFactory.merge({ cultureId: otherCulture.id }).create()

//     const response = await client.get('/api/v1/dashboard/resumo').bearerToken(token)

//     response.assertOk()
//     assert.equal(response.body().cultures.active, 1)
//     assert.equal(response.body().animals.active, 1)
//     assert.equal(response.body().eggs.today, 30)
//     assert.equal(response.body().machines.active, 1)
//     assert.equal(response.body().losses.total, 1)
//   })
// })
