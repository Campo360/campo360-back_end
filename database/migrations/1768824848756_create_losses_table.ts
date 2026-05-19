import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'losses'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table
        .integer('culture_id')
        .unsigned()
        .references('id')
        .inTable('cultures')
        .onDelete('CASCADE')
      table.date('loss_date')
      table.decimal('quantity')
      table.string('cause').notNullable().defaultTo('pragas')
      table.string('unit').notNullable().defaultTo('kg')
      table.text('observations')
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
