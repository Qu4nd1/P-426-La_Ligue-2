import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import Game from '#models/game'
import Team from '#models/team'
import {
  rankPlayers,
  rankTeams,
  type PlayerPerformance,
  type Result,
} from '#services/rankings_service'

export default class RankingsController {
  async index({ request, response }: HttpContext) {
    const filter = request.input('gameId')
    if (filter !== undefined && !/^[1-9]\d*$/.test(String(filter))) {
      return response.badRequest({ message: 'Jeu invalide.' })
    }
    const game = filter === undefined ? null : await Game.findOrFail(Number(filter))

    const query = db
      .from('matches as m')
      .join('tournaments as t', 't.id', 'm.tournament_id')
      .join('tournament_entries as h', 'h.id', 'm.home_entry_id')
      .join('tournament_entries as a', 'a.id', 'm.away_entry_id')
      .where('m.status', 'completed')
      .where((q) => q.whereNull('t.status').orWhereNot('t.status', 'cancelled'))
      .whereColumn('h.tournament_id', 'm.tournament_id')
      .whereColumn('a.tournament_id', 'm.tournament_id')
      .whereNotNull('m.home_score')
      .whereNotNull('m.away_score')
      .select(
        'm.id',
        'h.team_id as homeTeamId',
        'a.team_id as awayTeamId',
        'm.home_score as homeScore',
        'm.away_score as awayScore',
        'm.result_type as resultType'
      )
    if (game) query.where('t.game_id', game.id)
    const matches: Result[] = await query

    const teams = await Team.query().select('id', 'name', 'tag', 'logo_url')
    const teamIds = new Set(matches.flatMap((match) => [match.homeTeamId, match.awayTeamId]))
    if (game) {
      const entries = await db
        .from('tournament_entries as e')
        .join('tournaments as t', 't.id', 'e.tournament_id')
        .where('t.game_id', game.id)
        .where('e.status', 'accepted')
        .where((q) => q.whereNull('t.status').orWhereNot('t.status', 'cancelled'))
        .select('e.team_id')
      for (const entry of entries) teamIds.add(entry.team_id)
    }
    const teamInfo = teams
      .filter((team) => !game || teamIds.has(team.id))
      .map((team) => ({
        id: team.id,
        name: team.name,
        tag: team.tag,
        logoUrl: team.logoUrl,
      }))

    const performances: PlayerPerformance[] = matches.length
      ? await db
          .from('player_match_stats as p')
          .join('users as u', 'u.id', 'p.user_id')
          .join('matches as m', 'm.id', 'p.match_id')
          .join('tournaments as t', 't.id', 'm.tournament_id')
          .where('m.status', 'completed')
          .if(game !== null, (q) => q.where('t.game_id', game!.id))
          .select(
            'p.match_id as matchId',
            'p.user_id as userId',
            'p.team_id as teamId',
            'u.username',
            'u.avatar_url as avatarUrl',
            'p.kills',
            'p.deaths',
            'p.assists',
            'p.goals',
            'p.saves'
          )
      : []

    return {
      teams: rankTeams(teamInfo, matches),
      players: rankPlayers(teamInfo, matches, performances),
    }
  }
}
