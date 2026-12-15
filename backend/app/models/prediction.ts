import { PredictionSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import User from './user.ts'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Match from './match.ts'
import TournamentEntry from './tournament_entry.ts'

export default class Prediction extends PredictionSchema {
  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @belongsTo(() => Match)
  declare match: BelongsTo<typeof Match>

  // Inscription (équipe) que le spectateur voit gagner le match.
  @belongsTo(() => TournamentEntry, { foreignKey: 'predictedWinnerEntryId' })
  declare predictedWinnerEntry: BelongsTo<typeof TournamentEntry>
}
