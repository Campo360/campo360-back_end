import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import Culture from './culture.js'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import type { LossCauses } from '../constants/loss_causes.js'
import type { LossUnits } from '../constants/loss_units.js'

export default class Loss extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare cultureId: number

  @belongsTo(() => Culture)
  declare culture: BelongsTo<typeof Culture>

  @column.dateTime()
  declare lossDate: DateTime

  @column()
  declare quantity: number

  @column()
  declare cause: LossCauses

  @column()
  declare unit: LossUnits

  @column()
  declare observations: string | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}
