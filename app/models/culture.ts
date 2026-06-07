import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column, computed, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import Loss from './loss.js'
import User from './user.js'
import type { CultureStatus } from '../constants/culture_status.js'
import type { CultureType } from '../constants/culture_type.js'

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
  declare plantingDate: DateTime

  @column()
  declare harvestDays: number

  @computed()
  public get estimatedHarvestDate() {
    return this.plantingDate.plus({ days: this.harvestDays }).toISODate()
  }

  @column()
  declare cultureType: CultureType | null

  @column()
  declare status: CultureStatus

  @column.date()
  declare harvestDate: DateTime | null

  @hasMany(() => Loss)
  declare losses: HasMany<typeof Loss>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}
