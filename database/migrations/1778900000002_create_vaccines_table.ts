import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'vaccines'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('animal_id').unsigned().references('id').inTable('animals').onDelete('CASCADE')
      table.string('vaccine_type')
      table.dateTime('application_date')
      table.dateTime('next_dose_date').nullable()
      table.string('responsible').nullable()
      table.string('observations').nullable()
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
