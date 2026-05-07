import { DateTime } from "luxon"
import { LossCauses } from "../constants/loss_causes.js"
import { LossUnits } from "../constants/loss_units.js"
import Loss from "#models/loss"
import Culture from "#models/culture"

type CreateLossDTO = {
  lossDate: DateTime
  quantity: number
  cause: LossCauses
  unit: LossUnits
  observations?: string
}

export class LossService {
  public static async create(userId: number, cultureId: number, data: CreateLossDTO) {
    // Query para validar se a cultura pertence ao usuário
    const culture = await Culture.query()
      .where('id', cultureId)
      .where('user_id', userId)
      .first()

    if (!culture) {
      throw new Error('CULTURE_DOES_NOT_BELONG_TO_THE_USER')
    }

    return Loss.create({
      ...data,
      cultureId
    })
  }

  // listar perdas por cultura
  public static async findByCulture(userId: number, cultureId: number) {
    const culture = await Culture.query()
      .where('id', cultureId)
      .where('user_id', userId)
      .first()

    if (!culture) {
      throw new Error('CULTURE_DOES_NOT_BELONG_TO_THE_USER')
    }

    return Loss.query()
      .where('culture_id', cultureId)
      .orderBy('loss_date', 'desc')
  }

  // listar perdas por período
  public static async findByPeriod(userId: number, cultureId: number, startPeriodDate: DateTime, endPeriodDate: DateTime) {
    const culture = await Culture.query()
      .where('id', cultureId)
      .where('user_id', userId)
      .first()

    if (!culture) {
      throw new Error('CULTURE_DOES_NOT_BELONG_TO_THE_USER')
    }

    const startDate = startPeriodDate.toSQLDate()
    const endDate = endPeriodDate.toSQLDate()

    if (!startDate || !endDate) {
      throw new Error('INVALID_PERIOD_DATE')
    }

    return await Loss.query()
      .where('culture_id', cultureId)
      .whereBetween('loss_date', [startDate, endDate])
      .orderBy('loss_date', 'desc')
  }

  // excluir perda
  public static async delete(userId: number, cultureId: number, id: number) {
    const loss = await Loss.query()
      .join('cultures', 'cultures.id', 'losses.culture_id')
      .where('losses.id', id)
      .where('losses.culture_id', cultureId)
      .where('cultures.user_id', userId)
      .select('losses.*')
      .firstOrFail()

    await loss.delete()

    return loss
  }
}