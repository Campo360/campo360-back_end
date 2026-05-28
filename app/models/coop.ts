import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column, hasMany } from '@adonisjs/lucid/orm'
import User from './user.js'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import type { CoopStatus } from '../constants/coop_status.js'
import EggProduction from './egg_production.js'

export default class Coop extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @hasMany(() => EggProduction)
  declare eggProductions: HasMany<typeof EggProduction>

  @column()
  declare name: string

  @column()
  declare birdsQuantity: number

  @column()
  declare imagePath: string | null

  @column()
  declare status: CoopStatus

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}
