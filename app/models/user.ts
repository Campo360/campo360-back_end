import { DateTime } from 'luxon'
import hash from '@adonisjs/core/services/hash'
import { compose } from '@adonisjs/core/helpers'
import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import { DbAccessTokensProvider } from '@adonisjs/auth/access_tokens'
import Culture from './culture.js'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import Animal from './animal.js'
import SlaughterSetting from './slaughter_setting.js'
import Coop from './coop.js'
import Machine from './machine.js'

const AuthFinder = withAuthFinder(() => hash.use('scrypt'), {
  uids: ['email'],
  passwordColumnName: 'password',
})

export default class User extends compose(BaseModel, AuthFinder) {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare fullName: string | null

  @column()
  declare email: string

  @column({ serializeAs: null })
  declare password: string

  @column()
  declare profileType: number

  @column()
  declare city: string | null

  @column()
  declare state: string | null

  @column()
  declare latitude: number | null

  @column()
  declare longitude: number | null

  @column()
  declare profileImagePath: string | null

  @hasMany(() => Culture)
  declare cultures: HasMany<typeof Culture>

  @hasMany(() => Animal)
  declare animals: HasMany<typeof Animal>

  @hasMany(() => SlaughterSetting)
  declare slaughterSettings: HasMany<typeof SlaughterSetting>

  @hasMany(() => Coop)
  declare coops: HasMany<typeof Coop>

  @hasMany(() => Machine)
  declare machines: HasMany<typeof Machine>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  static accessTokens = DbAccessTokensProvider.forModel(User, {
    expiresIn: '12h',
    prefix: 'oat_',
    table: 'auth_access_tokens',
    type: 'auth_token',
    tokenSecretLength: 40,
  })
}
