import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import Loss from './loss.js'
import User from './user.js'

export default class Culture extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @column()
  declare cultureName: string

  @column()
  declare area: number

  @column.date()
  declare plantingData: DateTime

  @column()
  declare harvestDays: number

  @column.date()
  declare estimatedHarvestDate: DateTime

  @column()
  declare status: string

  @hasMany(() => Loss)
  declare losses: HasMany<typeof Loss>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}