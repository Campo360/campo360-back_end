import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'machines'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('user_id').unsigned().references('id').inTable('users').onDelete('CASCADE')
      table.string('name')
      table.string('type')
      table.string('manufacturer')
      table.integer('year')
      table.string('serial_number')
      table.integer('hours_of_use').unsigned().nullable()
      table.date('acquisition_date').nullable()
      table.date('next_maintenance_date').nullable()
      table.text('notes').nullable()
      table.decimal('fuel_consumption', 8, 2).unsigned().nullable()
      table.integer('efficiency').unsigned().nullable()
      table.string('status').defaultTo('ativo')
      table.string('image_path').nullable()
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
