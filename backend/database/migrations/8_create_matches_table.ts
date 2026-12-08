import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'matches'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')

      // Tournoi auquel appartient le match
      table
        .integer('tournament_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('tournaments')
        .onDelete('RESTRICT')

      // Première équipe (peut être inconnue)
      table
        .integer('home_entry_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('tournament_entries')
        .onDelete('RESTRICT')

      // Deuxième équipe (peut être inconnue)
      table
        .integer('away_entry_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('tournament_entries')
        .onDelete('RESTRICT')

      // Numéro du tour
      table.integer('round_number').unsigned().notNullable()

      // Date prévue du match
      table.dateTime('scheduled_at').nullable()

      // Scores
      table.integer('home_score').unsigned().nullable()
      table.integer('away_score').unsigned().nullable()

      // scheduled, live, completed...
      table.string('status', 20).defaultTo('scheduled')

      // Prochain match du bracket
      table
        .integer('next_match_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('matches')
        .onDelete('SET NULL')

      // Position du vainqueur dans le prochain match
      // home ou away
      table.string('next_match_slot', 4).nullable()

      // Index pour retrouver rapidement les matchs
      table.index(['tournament_id', 'round_number'])
      table.index(['next_match_id'])

      // Dates de création et modification
      table.timestamp('created_at').notNullable().defaultTo(this.now())
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
