import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'animals'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('user_id').unsigned().references('id').inTable('users').onDelete('CASCADE')
      table.string('identification')
      table.string('type').notNullable().defaultTo('corte')
      table.string('breed')
      table.dateTime('birth_date')
      table.string('status').notNullable().defaultTo('ativo')
      table.string('image_path').nullable()
      table.dateTime('entry_date').nullable()
      table.string('lot').nullable()
      table.text('notes').nullable()
      table.dateTime('slaughter_date').nullable()
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
