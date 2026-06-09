import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import User from './user.js'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import type { MachineStatus } from '../constants/machine_status.js'

export default class Machine extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @column()
  declare name: string

  @column()
  declare type: string

  @column()
  declare manufacturer: string | null

  @column()
  declare year: number | null

  @column()
  declare serialNumber: string

  @column()
  declare hoursOfUse: number | null

  @column()
  declare acquisitionDate: string | null

  @column()
  declare nextMaintenanceDate: string | null

  @column()
  declare notes: string | null

  @column()
  declare fuelConsumption: number | null

  @column()
  declare efficiency: number | null

  @column()
  declare imagePath: string | null

  @column()
  declare status: MachineStatus

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}
