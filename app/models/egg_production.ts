import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import Coop from './coop.js'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class EggProduction extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare coopId: number

  @belongsTo(() => Coop)
  declare coops: BelongsTo<typeof Coop>

  @column()
  declare production_date: DateTime
  
  @column()
  declare eggs_quantity: number

  @column()
  declare broken_eggs: number

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}