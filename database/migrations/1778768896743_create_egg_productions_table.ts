import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'egg_productions'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('coop_id').unsigned().references('id').inTable('coops').onDelete('CASCADE')
      table.dateTime('production_date')
      table.integer('eggs_quantity')
      table.integer('broken_eggs')
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
