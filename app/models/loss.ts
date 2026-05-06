import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import Culture from './culture.js'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class Loss extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare cultureId: number

  @belongsTo(() => Culture)
  declare culture: BelongsTo<typeof Culture>

  @column.date()
  declare lossDate: DateTime

  @column()
  declare quantity: number

  @column()
  declare cause: string

  @column()
  declare unit: string

  @column()
  declare observations: string | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}