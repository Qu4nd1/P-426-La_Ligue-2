import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'matches'

  async up() {
    const hasNextMatch = await this.schema.hasColumn(this.tableName, 'next_match_id')
    const hasNextSlot = await this.schema.hasColumn(this.tableName, 'next_match_slot')
    if (hasNextMatch && hasNextSlot) return
    this.schema.alterTable(this.tableName, (table) => {
      if (!hasNextMatch) {
        table
        .integer('next_match_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('matches')
        .onDelete('SET NULL')
        table.index(['next_match_id'])
      }
      if (!hasNextSlot) table.string('next_match_slot', 4).nullable()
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
