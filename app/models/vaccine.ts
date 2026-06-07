import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import Animal from './animal.js'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class Vaccine extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare animalId: number

  @belongsTo(() => Animal)
  declare animal: BelongsTo<typeof Animal>

  @column()
  declare vaccineType: string

  @column.dateTime()
  declare applicationDate: DateTime

  @column.dateTime()
  declare nextDoseDate: DateTime | null

  @column()
  declare responsible: string | null

  @column()
  declare observations: string | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}
