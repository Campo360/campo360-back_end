// import { test } from '@japa/runner'
// import { DateTime } from 'luxon'
// import Coop from '#models/coop'
// import EggProduction from '#models/egg_production'
// import { CoopService } from '#services/coop_service'
// import { EggProductionService } from '#services/egg_production_service'
// import { SlaughterService } from '#services/slaughter_service'
// import { DashboardService } from '#services/dashboard_service'
// import {
//   AnimalFactory,
//   CoopFactory,
//   CultureFactory,
//   EggProductionFactory,
//   MachineFactory,
//   LossFactory,
//   SlaughterSettingFactory,
//   UserFactory,
// } from '#database/factories/index'
// import { migrateTestDatabase, useGlobalTransaction } from '#tests/helpers/database'
// import { captureError } from '#tests/helpers/errors'

// test.group('CoopService', (group) => {
//   group.setup(() => migrateTestDatabase())
//   group.each.setup(() => useGlobalTransaction())

//   test('creates a coop for a user', async ({ assert }) => {
//     const user = await UserFactory.create()

//     const coop = await CoopService.create(user.id, {
//       name: 'Galinheiro 1',
//       birdsQuantity: 100,
//     })

//     assert.equal(coop.userId, user.id)
//     assert.equal(coop.status, 'ativo')
//   })

//   test('lists only coops from the requested user', async ({ assert }) => {
//     const user = await UserFactory.create()
//     const otherUser = await UserFactory.create()
//     const firstCoop = await CoopFactory.merge({ userId: user.id }).create()
//     const secondCoop = await CoopFactory.merge({ userId: user.id }).create()
//     await CoopFactory.merge({ userId: otherUser.id }).create()

//     const page = await CoopService.list(user.id, { limit: 10 })

//     assert.sameMembers(
//       page.all().map((coop) => coop.id),
//       [firstCoop.id, secondCoop.id]
//     )
//   })

//   test('updates only a coop from the requested user', async ({ assert }) => {
//     const user = await UserFactory.create()
//     const coop = await CoopFactory.merge({ userId: user.id }).create()

//     const updated = await CoopService.update(user.id, coop.id, {
//       name: 'Galinheiro Atualizado',
//     })

//     assert.equal(updated.id, coop.id)
//     assert.equal(updated.name, 'Galinheiro Atualizado')
//   })

//   test('does not allow updating another user coop', async ({ assert }) => {
//     const owner = await UserFactory.create()
//     const otherUser = await UserFactory.create()
//     const coop = await CoopFactory.merge({
//       userId: owner.id,
//       name: 'Galinheiro Protegido',
//     }).create()

//     const error = await captureError(() =>
//       CoopService.update(otherUser.id, coop.id, { name: 'Galinheiro Invadido' })
//     )
//     await coop.refresh()

//     assert.exists(error)
//     assert.equal(coop.name, 'Galinheiro Protegido')
//   })

//   test('deletes only a coop from the requested user', async ({ assert }) => {
//     const user = await UserFactory.create()
//     const coop = await CoopFactory.merge({ userId: user.id }).create()

//     await CoopService.delete(user.id, coop.id)

//     assert.isNull(await Coop.find(coop.id))
//   })

//   test('does not allow deleting another user coop', async ({ assert }) => {
//     const owner = await UserFactory.create()
//     const otherUser = await UserFactory.create()
//     const coop = await CoopFactory.merge({ userId: owner.id }).create()

//     const error = await captureError(() => CoopService.delete(otherUser.id, coop.id))

//     assert.exists(error)
//     assert.isNotNull(await Coop.find(coop.id))
//   })
// })

// test.group('EggProductionService', (group) => {
//   group.setup(() => migrateTestDatabase())
//   group.each.setup(() => useGlobalTransaction())

//   test('creates egg production for a coop from the requested user', async ({ assert }) => {
//     const user = await UserFactory.create()
//     const coop = await CoopFactory.merge({ userId: user.id }).create()

//     const production = await EggProductionService.create(user.id, coop.id, {
//       productionDate: DateTime.now().minus({ days: 1 }),
//       eggsQuantity: 60,
//       brokenEggs: 3,
//     })

//     assert.equal(production.coopId, coop.id)
//     assert.equal(production.eggsQuantity, 60)
//     assert.equal(production.brokenEggs, 3)
//   })

//   test('does not allow creating egg production for another user coop', async ({ assert }) => {
//     const owner = await UserFactory.create()
//     const otherUser = await UserFactory.create()
//     const coop = await CoopFactory.merge({ userId: owner.id }).create()

//     const error = await captureError(() =>
//       EggProductionService.create(otherUser.id, coop.id, {
//         productionDate: DateTime.now().minus({ days: 1 }),
//         eggsQuantity: 60,
//       })
//     )

//     assert.exists(error)
//   })

//   test('lists egg production only from a requested user coop', async ({ assert }) => {
//     const user = await UserFactory.create()
//     const coop = await CoopFactory.merge({ userId: user.id }).create()
//     const otherCoop = await CoopFactory.merge({ userId: user.id }).create()
//     const production = await EggProductionFactory.merge({ coopId: coop.id }).create()
//     await EggProductionFactory.merge({ coopId: otherCoop.id }).create()

//     const page = await EggProductionService.listByCoop(user.id, coop.id, { limit: 10 })

//     assert.deepEqual(
//       page.all().map((item) => item.id),
//       [production.id]
//     )
//   })

//   test('does not list egg production from another user coop', async ({ assert }) => {
//     const owner = await UserFactory.create()
//     const otherUser = await UserFactory.create()
//     const coop = await CoopFactory.merge({ userId: owner.id }).create()
//     await EggProductionFactory.merge({ coopId: coop.id }).create()

//     const error = await captureError(() => EggProductionService.listByCoop(otherUser.id, coop.id))

//     assert.exists(error)
//   })

//   test('respects date range filters when listing egg production', async ({ assert }) => {
//     const user = await UserFactory.create()
//     const coop = await CoopFactory.merge({ userId: user.id }).create()
//     const included = await EggProductionFactory.merge({
//       coopId: coop.id,
//       productionDate: DateTime.fromISO('2026-03-10T00:00:00'),
//     }).create()
//     await EggProductionFactory.merge({
//       coopId: coop.id,
//       productionDate: DateTime.fromISO('2026-04-10T00:00:00'),
//     }).create()

//     const page = await EggProductionService.listByCoop(user.id, coop.id, {
//       startDate: '2026-03-01',
//       endDate: '2026-03-31',
//       limit: 10,
//     })

//     assert.deepEqual(
//       page.all().map((item) => item.id),
//       [included.id]
//     )
//   })

//   test('does not allow updating egg production from another user coop', async ({ assert }) => {
//     const owner = await UserFactory.create()
//     const otherUser = await UserFactory.create()
//     const coop = await CoopFactory.merge({ userId: owner.id }).create()
//     const production = await EggProductionFactory.merge({
//       coopId: coop.id,
//       productionDate: DateTime.now(),
//       eggsQuantity: 40,
//     }).create()

//     const error = await captureError(() =>
//       EggProductionService.update(otherUser.id, production.id, { eggsQuantity: 50 })
//     )
//     await production.refresh()

//     assert.exists(error)
//     assert.equal(production.eggsQuantity, 40)
//   })

//   test('does not allow deleting egg production from another user coop', async ({ assert }) => {
//     const owner = await UserFactory.create()
//     const otherUser = await UserFactory.create()
//     const coop = await CoopFactory.merge({ userId: owner.id }).create()
//     const production = await EggProductionFactory.merge({ coopId: coop.id }).create()

//     const error = await captureError(() => EggProductionService.delete(otherUser.id, production.id))

//     assert.exists(error)
//     assert.isNotNull(await EggProduction.find(production.id))
//   })
// })

// test.group('SlaughterService', (group) => {
//   group.setup(() => migrateTestDatabase())
//   group.each.setup(() => useGlobalTransaction())

//   test('creates slaughter settings for a user when none exists', async ({ assert }) => {
//     const user = await UserFactory.create()

//     const settings = await SlaughterService.updateSettings(user.id, {
//       targetWeight: 450,
//       minimumAgeMonths: 24,
//       dailyGain: 1.2,
//     })

//     assert.equal(settings.userId, user.id)
//     assert.equal(Number(settings.targetWeight), 450)
//   })

//   test('updates only slaughter settings from the requested user', async ({ assert }) => {
//     const user = await UserFactory.create()
//     const otherUser = await UserFactory.create()
//     const settings = await SlaughterSettingFactory.merge({ userId: user.id }).create()
//     const otherSettings = await SlaughterSettingFactory.merge({
//       userId: otherUser.id,
//       targetWeight: 380,
//     }).create()

//     const updated = await SlaughterService.updateSettings(user.id, {
//       targetWeight: 500,
//     })
//     await otherSettings.refresh()

//     assert.equal(updated.id, settings.id)
//     assert.equal(Number(updated.targetWeight), 500)
//     assert.equal(Number(otherSettings.targetWeight), 380)
//   })

//   test('fetches only slaughter settings from the requested user', async ({ assert }) => {
//     const user = await UserFactory.create()
//     const otherUser = await UserFactory.create()
//     const settings = await SlaughterSettingFactory.merge({ userId: user.id }).create()
//     await SlaughterSettingFactory.merge({ userId: otherUser.id }).create()

//     const result = await SlaughterService.getSettings(user.id)

//     assert.equal(result?.id, settings.id)
//     assert.equal(result?.userId, user.id)
//   })

//   test('does not estimate slaughter for another user animal', async ({ assert }) => {
//     const owner = await UserFactory.create()
//     const otherUser = await UserFactory.create()
//     const animal = await AnimalFactory.merge({ userId: owner.id, type: 'corte' }).create()
//     await SlaughterSettingFactory.merge({ userId: otherUser.id }).create()

//     const error = await captureError(() =>
//       SlaughterService.estimateForAnimal(otherUser.id, animal.id)
//     )

//     assert.exists(error)
//   })
// })

// test.group('DashboardService', (group) => {
//   group.setup(() => migrateTestDatabase())
//   group.each.setup(() => useGlobalTransaction())

//   test('returns zero values when the user has no data', async ({ assert }) => {
//     const user = await UserFactory.create()

//     const summary = await DashboardService.summary(user.id)

//     assert.equal(summary.cultures.active, 0)
//     assert.equal(summary.animals.active, 0)
//     assert.equal(summary.eggs.today, 0)
//     assert.equal(summary.eggs.averageLast7Days, 0)
//     assert.equal(summary.machines.active, 0)
//     assert.equal(summary.machines.maintenance, 0)
//     assert.equal(summary.losses.total, 0)
//   })

//   test('aggregates only records from the requested user', async ({ assert }) => {
//     const user = await UserFactory.create()
//     const otherUser = await UserFactory.create()
//     const coop = await CoopFactory.merge({ userId: user.id }).create()
//     const otherCoop = await CoopFactory.merge({ userId: otherUser.id }).create()

//     await CultureFactory.merge({ userId: user.id, status: 'ativa' }).create()
//     const culture = await CultureFactory.merge({ userId: user.id, status: 'ativa' }).create()
//     const otherCulture = await CultureFactory.merge({
//       userId: otherUser.id,
//       status: 'ativa',
//     }).create()
//     await AnimalFactory.merge({ userId: user.id, type: 'leite', status: 'ativo' }).create()
//     await AnimalFactory.merge({ userId: otherUser.id, type: 'leite', status: 'ativo' }).create()
//     await MachineFactory.merge({ userId: user.id, status: 'ativo' }).create()
//     await MachineFactory.merge({ userId: user.id, status: 'manutencao' }).create()
//     await MachineFactory.merge({ userId: otherUser.id, status: 'ativo' }).create()
//     await EggProductionFactory.merge({
//       coopId: coop.id,
//       productionDate: DateTime.now(),
//       eggsQuantity: 70,
//     }).create()
//     await EggProductionFactory.merge({
//       coopId: otherCoop.id,
//       productionDate: DateTime.now(),
//       eggsQuantity: 200,
//     }).create()
//     await LossFactory.merge({ cultureId: culture.id }).create()
//     await LossFactory.merge({ cultureId: otherCulture.id }).create()

//     const summary = await DashboardService.summary(user.id)

//     assert.equal(summary.cultures.active, 2)
//     assert.equal(summary.animals.active, 1)
//     assert.equal(summary.eggs.today, 70)
//     assert.equal(summary.eggs.averageLast7Days, 10)
//     assert.equal(summary.machines.active, 1)
//     assert.equal(summary.machines.maintenance, 1)
//     assert.equal(summary.losses.total, 1)
//   })
// })
