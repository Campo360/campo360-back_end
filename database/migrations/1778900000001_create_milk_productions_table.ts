import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'milk_productions'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('animal_id').unsigned().references('id').inTable('animals').onDelete('CASCADE')
      table.date('production_date')
      table.decimal('liters_quantity', 8, 2)
      table.string('observations').nullable()
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
