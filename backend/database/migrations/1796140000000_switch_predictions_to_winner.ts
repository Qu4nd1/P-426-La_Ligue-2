import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Les pronostics portent désormais sur le vainqueur du match,
 * et non plus sur le score exact.
 */
export default class extends BaseSchema {
  protected tableName = 'predictions'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table
        .integer('predicted_winner_entry_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('tournament_entries')
        .onDelete('CASCADE')
    })

    // Conserver les anciens pronostics : le vainqueur est déduit du score prédit.
    this.defer(async (db) => {
      await db.rawQuery(`
        UPDATE predictions p
        JOIN matches m ON m.id = p.match_id
        SET p.predicted_winner_entry_id = CASE
          WHEN p.predicted_home_score > p.predicted_away_score THEN m.home_entry_id
          WHEN p.predicted_away_score > p.predicted_home_score THEN m.away_entry_id
          ELSE NULL
        END
      `)
      // Un score nul ne désigne aucun vainqueur : le pronostic n'est plus exploitable.
      await db.from(this.tableName).whereNull('predicted_winner_entry_id').delete()
    })

    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('predicted_home_score')
      table.dropColumn('predicted_away_score')
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.integer('predicted_home_score').unsigned().notNullable().defaultTo(0)
      table.integer('predicted_away_score').unsigned().notNullable().defaultTo(0)
    })

    // Approximation : le vainqueur choisi reçoit 1-0.
    this.defer(async (db) => {
      await db.rawQuery(`
        UPDATE predictions p
        JOIN matches m ON m.id = p.match_id
        SET p.predicted_home_score = IF(p.predicted_winner_entry_id = m.home_entry_id, 1, 0),
            p.predicted_away_score = IF(p.predicted_winner_entry_id = m.away_entry_id, 1, 0)
      `)
    })

    this.schema.alterTable(this.tableName, (table) => {
      table.dropForeign(['predicted_winner_entry_id'])
      table.dropColumn('predicted_winner_entry_id')
    })
  }
}
