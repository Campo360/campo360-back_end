// import { execSync } from 'node:child_process'
// import env from '#start/env'

// /**
//  * Executa migrations automaticamente em produção
//  * antes do servidor ouvir requisições.
//  */
// export async function runMigrations() {
//   if (env.get('NODE_ENV') !== 'production') {
//     return
//   }

//   console.log('Running migrations before server start...')

//   try {
//     execSync('node ace migration:run --force', { stdio: 'inherit' })
//     console.log('Migrations completed.')
//   } catch (error) {
//     console.error('Migration failed.')
//     throw error
//   }
// }
