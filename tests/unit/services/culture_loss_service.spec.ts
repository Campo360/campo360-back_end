import { test } from '@japa/runner'
import { DateTime } from 'luxon'
import Culture from '#models/culture'
import Loss from '#models/loss'
import { CultureService } from '#services/culture_service'
import { LossService } from '#services/loss_service'
import { UserFactory, CultureFactory, LossFactory } from '#database/factories/index'
import { migrateTestDatabase, useGlobalTransaction } from '#tests/helpers/database'

async function captureError(operation: () => Promise<unknown>): Promise<Error | null> {
  try {
    await operation()
    return null
  } catch (caught) {
    return caught as Error
  }
}

test.group('CultureService', (group) => {
  group.setup(() => migrateTestDatabase())
  group.each.setup(() => useGlobalTransaction())

  test('creates a culture for a user', async ({ assert }) => {
    const user = await UserFactory.create()

    const culture = await CultureService.create({
      userId: user.id,
      cultureName: 'Milho Safra',
      area: 12,
      plantingDate: DateTime.now().minus({ days: 10 }),
      status: 'ativa',
    })

    assert.equal(culture.userId, user.id)
    assert.equal(culture.cultureName, 'Milho Safra')
  })

  test('does not allow duplicate culture name for the same user', async ({ assert }) => {
    const user = await UserFactory.create()
    const payload = {
      userId: user.id,
      cultureName: 'Soja Safra',
      area: 20,
      plantingDate: DateTime.now().minus({ days: 5 }),
      status: 'ativa' as const,
    }

    await CultureService.create(payload)
    const error = await captureError(() => CultureService.create(payload))

    assert.equal(error?.message, 'CULTURE_ALREADY_EXISTS')
  })

  test('allows same culture name for different users', async ({ assert }) => {
    const firstUser = await UserFactory.create()
    const secondUser = await UserFactory.create()

    const firstCulture = await CultureService.create({
      userId: firstUser.id,
      cultureName: 'Feijao',
      area: 10,
      plantingDate: DateTime.now().minus({ days: 5 }),
      status: 'ativa',
    })
    const secondCulture = await CultureService.create({
      userId: secondUser.id,
      cultureName: 'Feijao',
      area: 8,
      plantingDate: DateTime.now().minus({ days: 5 }),
      status: 'ativa',
    })

    assert.equal(firstCulture.cultureName, secondCulture.cultureName)
    assert.notEqual(firstCulture.userId, secondCulture.userId)
  })

  test('lists only cultures from the requested user', async ({ assert }) => {
    const user = await UserFactory.create()
    const otherUser = await UserFactory.create()
    const firstCulture = await CultureFactory.merge({ userId: user.id }).create()
    const secondCulture = await CultureFactory.merge({ userId: user.id }).create()
    await CultureFactory.merge({ userId: otherUser.id }).create()

    const page = await CultureService.list(user.id, { limit: 10 })
    const cultureIds = page.all().map((culture) => culture.id)

    assert.sameMembers(cultureIds, [firstCulture.id, secondCulture.id])
  })

  test('updates only a culture from the requested user', async ({ assert }) => {
    const user = await UserFactory.create()
    const culture = await CultureFactory.merge({ userId: user.id }).create()

    const updated = await CultureService.update(culture.id, user.id, {
      cultureName: 'Cultura Atualizada',
    })

    assert.equal(updated.id, culture.id)
    assert.equal(updated.cultureName, 'Cultura Atualizada')
  })

  test('does not allow updating another user culture', async ({ assert }) => {
    const owner = await UserFactory.create()
    const otherUser = await UserFactory.create()
    const culture = await CultureFactory.merge({
      userId: owner.id,
      cultureName: 'Cultura Protegida',
    }).create()

    const error = await captureError(() =>
      CultureService.update(culture.id, otherUser.id, { cultureName: 'Alteracao Indevida' })
    )
    await culture.refresh()

    assert.exists(error)
    assert.equal(culture.cultureName, 'Cultura Protegida')
  })

  test('deletes only a culture from the requested user', async ({ assert }) => {
    const user = await UserFactory.create()
    const culture = await CultureFactory.merge({ userId: user.id }).create()

    await CultureService.delete(culture.id, user.id)

    const deletedCulture = await Culture.find(culture.id)
    assert.isNull(deletedCulture)
  })

  test('does not allow deleting another user culture', async ({ assert }) => {
    const owner = await UserFactory.create()
    const otherUser = await UserFactory.create()
    const culture = await CultureFactory.merge({ userId: owner.id }).create()

    const error = await captureError(() => CultureService.delete(culture.id, otherUser.id))
    const existingCulture = await Culture.find(culture.id)

    assert.exists(error)
    assert.isNotNull(existingCulture)
  })
})

test.group('LossService', (group) => {
  group.setup(() => migrateTestDatabase())
  group.each.setup(() => useGlobalTransaction())

  test('creates a loss for a culture from the requested user', async ({ assert }) => {
    const user = await UserFactory.create()
    const culture = await CultureFactory.merge({ userId: user.id }).create()

    const loss = await LossService.create(user.id, culture.id, {
      lossDate: DateTime.now().minus({ days: 1 }),
      quantity: 4,
      cause: 'clima',
      unit: 'kg',
      observations: 'Chuva forte',
    })

    assert.equal(loss.cultureId, culture.id)
    assert.equal(Number(loss.quantity), 4)
  })

  test('does not allow creating a loss for another user culture', async ({ assert }) => {
    const owner = await UserFactory.create()
    const otherUser = await UserFactory.create()
    const culture = await CultureFactory.merge({ userId: owner.id }).create()

    const error = await captureError(() =>
      LossService.create(otherUser.id, culture.id, {
        lossDate: DateTime.now().minus({ days: 1 }),
        quantity: 4,
        cause: 'clima',
        unit: 'kg',
      })
    )

    assert.equal(error?.message, 'CULTURE_DOES_NOT_BELONG_TO_THE_USER')
  })

  test('lists losses only from the requested culture', async ({ assert }) => {
    const user = await UserFactory.create()
    const culture = await CultureFactory.merge({ userId: user.id }).create()
    const otherCulture = await CultureFactory.merge({ userId: user.id }).create()
    const firstLoss = await LossFactory.merge({ cultureId: culture.id }).create()
    const secondLoss = await LossFactory.merge({ cultureId: culture.id }).create()
    await LossFactory.merge({ cultureId: otherCulture.id }).create()

    const losses = await LossService.findByCulture(user.id, culture.id)
    const lossIds = losses.map((loss) => loss.id)

    assert.sameMembers(lossIds, [firstLoss.id, secondLoss.id])
  })

  test('lists losses only for cultures from the requested user', async ({ assert }) => {
    const user = await UserFactory.create()
    const otherUser = await UserFactory.create()
    const culture = await CultureFactory.merge({ userId: user.id }).create()
    const otherCulture = await CultureFactory.merge({ userId: otherUser.id }).create()
    const ownLoss = await LossFactory.merge({ cultureId: culture.id }).create()
    await LossFactory.merge({ cultureId: otherCulture.id }).create()

    const losses = await LossService.findByCulture(user.id, culture.id)

    assert.deepEqual(
      losses.map((loss) => loss.id),
      [ownLoss.id]
    )
  })

  test('does not list losses for another user culture', async ({ assert }) => {
    const owner = await UserFactory.create()
    const otherUser = await UserFactory.create()
    const culture = await CultureFactory.merge({ userId: owner.id }).create()
    await LossFactory.merge({ cultureId: culture.id }).create()

    const error = await captureError(() => LossService.findByCulture(otherUser.id, culture.id))

    assert.equal(error?.message, 'CULTURE_DOES_NOT_BELONG_TO_THE_USER')
  })

  test('deletes only a loss linked to a culture from the requested user', async ({ assert }) => {
    const user = await UserFactory.create()
    const culture = await CultureFactory.merge({ userId: user.id }).create()
    const loss = await LossFactory.merge({ cultureId: culture.id }).create()

    await LossService.delete(user.id, culture.id, loss.id)

    const deletedLoss = await Loss.find(loss.id)
    assert.isNull(deletedLoss)
  })

  test('does not allow deleting another user loss', async ({ assert }) => {
    const owner = await UserFactory.create()
    const otherUser = await UserFactory.create()
    const culture = await CultureFactory.merge({ userId: owner.id }).create()
    const loss = await LossFactory.merge({ cultureId: culture.id }).create()

    const error = await captureError(() => LossService.delete(otherUser.id, culture.id, loss.id))
    const existingLoss = await Loss.find(loss.id)

    assert.exists(error)
    assert.isNotNull(existingLoss)
  })

  test('filters losses by period for a culture from the requested user', async ({ assert }) => {
    const user = await UserFactory.create()
    const culture = await CultureFactory.merge({ userId: user.id }).create()
    const includedLoss = await LossFactory.merge({
      cultureId: culture.id,
      lossDate: DateTime.fromISO('2026-01-10T00:00:00'),
    }).create()
    await LossFactory.merge({
      cultureId: culture.id,
      lossDate: DateTime.fromISO('2026-02-10T00:00:00'),
    }).create()

    const losses = await LossService.findByPeriod(
      user.id,
      culture.id,
      DateTime.fromISO('2026-01-01T00:00:00'),
      DateTime.fromISO('2026-01-31T00:00:00')
    )

    assert.deepEqual(
      losses.map((loss) => loss.id),
      [includedLoss.id]
    )
  })
})
