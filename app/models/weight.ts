import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import Animal from './animal.js'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class Weight extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare animalId: number

  @belongsTo(() => Animal)
  declare animal: BelongsTo<typeof Animal>

  @column.dateTime()
  declare weighingDate: DateTime

  @column()
  declare weight: number

  @column()
  declare notes: string

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}
