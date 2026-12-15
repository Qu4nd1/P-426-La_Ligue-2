import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'player_match_stats'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table
        .integer('match_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('matches')
        .onDelete('CASCADE')
      table
        .integer('user_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')
      table
        .integer('team_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('teams')
        .onDelete('CASCADE')
      table.integer('kills').unsigned().notNullable().defaultTo(0)
      table.integer('deaths').unsigned().notNullable().defaultTo(0)
      table.integer('assists').unsigned().notNullable().defaultTo(0)
      table.integer('goals').unsigned().notNullable().defaultTo(0)
      table.integer('saves').unsigned().notNullable().defaultTo(0)
      table.unique(['match_id', 'user_id'])
      table.index(['user_id'])
      table.timestamp('created_at').notNullable().defaultTo(this.now())
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
