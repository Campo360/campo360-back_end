import env from '#start/env'
import testUtils from '@adonisjs/core/services/test_utils'

function databaseTarget(): string {
  return `${env.get('DB_DATABASE')} ${env.get('DATABASE_URL')}`.toLowerCase()
}

export function assertSafeTestDatabase(): void {
  if (!databaseTarget().includes('test')) {
    throw new Error(
      'Refusing to run database tests: configure DB_DATABASE or DATABASE_URL with a dedicated test database'
    )
  }
}

export async function migrateTestDatabase() {
  assertSafeTestDatabase()
  return testUtils.db().migrate()
}

export async function useGlobalTransaction() {
  assertSafeTestDatabase()
  return testUtils.db().withGlobalTransaction()
}
