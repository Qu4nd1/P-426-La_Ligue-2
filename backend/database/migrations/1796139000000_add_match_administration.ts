import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'matches'
  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('result_type', 20).nullable()
      table.integer('replay_count').unsigned().notNullable().defaultTo(0)
    })
  }
  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('result_type')
      table.dropColumn('replay_count')
    })
  }
}
