import User from '#models/user'
import { BaseSeeder } from '@adonisjs/lucid/seeders'

export default class extends BaseSeeder {
  async run() {
    await User.updateOrCreate(
      { email: 'lucas@gmail.com' },
      {
        fullName: 'Lucas',
        email: 'lucas@gmail.com',
        password: '1234',
        profileType: 0,
      }
    )
    console.log('User admin created')
  }
}
