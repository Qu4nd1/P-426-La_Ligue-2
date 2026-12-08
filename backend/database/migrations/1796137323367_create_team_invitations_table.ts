import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'team_invitations'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')

      table
        .integer('team_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('teams')
        .onDelete('CASCADE')

      table
        .integer('user_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')

      table.integer('invited_by').unsigned().notNullable().references('id').inTable('users')

      table
        .enum('status', ['pending', 'accepted', 'declined', 'cancelled'])
        .notNullable()
        .defaultTo('pending')

      table.timestamp('created_at').notNullable().defaultTo(this.now())
      table.timestamp('updated_at').nullable()

      table.index(['user_id', 'status'])
      table.index(['team_id', 'status'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
