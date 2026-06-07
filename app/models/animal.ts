import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column, hasMany } from '@adonisjs/lucid/orm'
import User from './user.js'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import type { AnimalTypes } from '../constants/animal_types.js'
import type { AnimalStatus } from '../constants/animal_status.js'
import Weight from './weight.js'

export default class Animal extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @hasMany(() => Weight)
  declare weights: HasMany<typeof Weight>

  @column()
  declare identification: string

  @column()
  declare type: AnimalTypes

  @column()
  declare breed: string

  @column()
  declare imagePath: string | null

  @column.dateTime()
  declare birthDate: DateTime

  @column.dateTime()
  declare entryDate: DateTime | null

  @column()
  declare lot: string | null

  @column()
  declare notes: string | null

  @column()
  declare status: AnimalStatus

  @column.dateTime()
  declare slaughterDate: DateTime | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}
