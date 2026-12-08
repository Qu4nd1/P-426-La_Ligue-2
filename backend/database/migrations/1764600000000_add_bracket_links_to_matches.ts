import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'matches'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table
        .integer('next_match_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('matches')
        .onDelete('SET NULL')
      table.string('next_match_slot', 4).nullable()
      table.index(['next_match_id'])
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropIndex(['next_match_id'])
      table.dropForeign(['next_match_id'])
      table.dropColumn('next_match_slot')
      table.dropColumn('next_match_id')
    })
  }
}
