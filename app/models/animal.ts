import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import User from './user.js'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import type { animalTypes } from '../constants/animal_types.js'
import type{ animalStatus } from '../constants/animal_status.js'

export default class Animal extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @column()
  declare identification: string

  @column()
  declare type: animalTypes

  @column()
  declare breed: string

  @column.dateTime()
  declare birth_date: DateTime

  @column()
  declare status: animalStatus

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}