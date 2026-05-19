import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'weights'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('animal_id').unsigned().references('id').inTable('animals').onDelete('CASCADE')
      table.dateTime('weighing_date')
      table.decimal('weight', 8, 2)
      table.text('notes')
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
