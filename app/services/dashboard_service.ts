import Culture from '#models/culture'
import Animal from '#models/animal'
import Machine from '#models/machine'
import EggProduction from '#models/egg_production'
import Loss from '#models/loss'
import { DateTime } from 'luxon'
import { SlaughterService } from '#services/slaughter_service'

export class DashboardService {
  public static async summary(userId: number) {
    try{
    const today = DateTime.now().toSQLDate()

    const activeCultures = await Culture.query()
      .where('user_id', userId)
      .where('status', 'ativa')
      .count('* as total')
      .first()

    const nextHarvests = await Culture.query()
      .where('user_id', userId)
      .whereIn('status', ['ativa', 'em_colheita'])
      .orderByRaw("planting_date + (harvest_days * interval '1 day') asc")
      .limit(3)

    const activeAnimals = await Animal.query()
      .where('user_id', userId)
      .where('status', 'ativo')
      .count('* as total')
      .first()

    const slaughterEstimates = await SlaughterService.estimateForAll(userId)

    const readyForSlaughter = slaughterEstimates.filter((item) => item.status === 'pronto').length

    const nearSlaughter = slaughterEstimates.filter((item) => item.status === 'proximo').length

    const eggsToday = await EggProduction.query()
      .join('coops', 'coops.id', 'egg_productions.coop_id')
      .where('coops.user_id', userId)
      .whereRaw('DATE(egg_productions.production_date) = ?', [today])
      .sum('egg_productions.eggs_quantity as total')
      .first()

    const sevenDaysAgo = DateTime.now().minus({ days: 6 }).toSQLDate()

    const eggsLast7Days = await EggProduction.query()
      .join('coops', 'coops.id', 'egg_productions.coop_id')
      .where('coops.user_id', userId)
      .whereRaw('DATE(egg_productions.production_date) BETWEEN ? AND ?', [sevenDaysAgo, today])
      .sum('egg_productions.eggs_quantity as total')
      .first()

    const activeMachines = await Machine.query()
      .where('user_id', userId)
      .where('status', 'ativo')
      .count('* as total')
      .first()

    const maintenanceMachines = await Machine.query()
      .where('user_id', userId)
      .where('status', 'manutencao')
      .count('* as total')
      .first()

    const losses = await Loss.query()
      .join('cultures', 'cultures.id', 'losses.culture_id')
      .where('cultures.user_id', userId)
      .count('losses.id as total')
      .first()

    const eggsTodayTotal = Number(eggsToday?.$extras.total ?? 0)
    const eggsLast7DaysTotal = Number(eggsLast7Days?.$extras.total ?? 0)

    return {
      cultures: {
        active: Number(activeCultures?.$extras.total ?? 0),
        nextHarvests,
      },

      animals: {
        active: Number(activeAnimals?.$extras.total ?? 0),
        readyForSlaughter,
        nearSlaughter,
      },

      eggs: {
        today: eggsTodayTotal,
        averageLast7Days: Number((eggsLast7DaysTotal / 7).toFixed(2)),
      },

      machines: {
        active: Number(activeMachines?.$extras.total ?? 0),
        maintenance: Number(maintenanceMachines?.$extras.total ?? 0),
      },

      losses: {
        total: Number(losses?.$extras.total ?? 0),
      },
    }
  } catch(error: any) {
      console.error('DASHBOARD_SLAUGHTER_ERROR:', error)
      throw error(error)
    }
  }
}
