import type { HttpContext } from '@adonisjs/core/http'
import { Exception } from '@adonisjs/core/exceptions'
import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import Match from '#models/match'
import { playerMatchStatsValidator } from '#validators/player_match_stat'

async function matchContext(id: number, trx?: TransactionClientContract) {
  const query = Match.query({ client: trx }).where('id', id)
  if (trx) query.forUpdate()
  const match = await query
    .preload('tournament', (q) => q.preload('game'))
    .preload('homeEntry', (q) => q.preload('team'))
    .preload('awayEntry', (q) => q.preload('team'))
    .firstOrFail()
  if (
    match.status !== 'completed' ||
    (match.resultType && match.resultType !== 'played') ||
    match.tournament.status === 'cancelled' ||
    !match.homeEntry ||
    !match.awayEntry ||
    match.homeEntry.tournamentId !== match.tournamentId ||
    match.awayEntry.tournamentId !== match.tournamentId ||
    match.homeEntry.teamId === match.awayEntry.teamId ||
    match.homeScore === null ||
    match.awayScore === null
  ) {
    throw new Exception('Les statistiques sont réservées aux matchs joués et terminés.', {
      status: 422,
    })
  }
  const teams = [match.homeEntry.team, match.awayEntry.team].map((t) => ({
    id: t.id,
    name: t.name,
  }))
  const client = trx ?? db
  const date = (match.scheduledAt ?? match.updatedAt ?? match.createdAt).toJSDate()
  const members = await client
    .from('team_members as tm')
    .join('users as u', 'u.id', 'tm.user_id')
    .whereIn(
      'tm.team_id',
      teams.map((t) => t.id)
    )
    .where('tm.joined_at', '<=', date)
    .where((q) => q.whereNull('tm.left_at').orWhere('tm.left_at', '>', date))
    .distinct('tm.team_id as teamId', 'u.id as userId', 'u.username')
  const saved = await client
    .from('player_match_stats as p')
    .join('users as u', 'u.id', 'p.user_id')
    .where('p.match_id', match.id)
    .select(
      'p.team_id as teamId',
      'p.user_id as userId',
      'u.username',
      'p.kills',
      'p.deaths',
      'p.assists',
      'p.goals',
      'p.saves'
    )
  const candidates = new Map<string, { userId: number; teamId: number; username: string }>()
  for (const member of [...members, ...saved]) {
    if (teams.some((team) => team.id === member.teamId))
      candidates.set(`${member.teamId}:${member.userId}`, {
        userId: member.userId,
        teamId: member.teamId,
        username: member.username,
      })
  }
  const players = [...candidates.values()]
    .sort((a, b) => a.username.localeCompare(b.username))
    .map((member) => {
      const stat = saved.find((s) => s.userId === member.userId && s.teamId === member.teamId)
      return {
        ...member,
        participated: !!stat,
        kills: stat?.kills ?? 0,
        deaths: stat?.deaths ?? 0,
        assists: stat?.assists ?? 0,
        goals: stat?.goals ?? 0,
        saves: stat?.saves ?? 0,
      }
    })
  return { match, teams, players, game: match.tournament.game }
}

export default class PlayerMatchStatsController {
  async show({ params }: HttpContext) {
    const { match, teams, players, game } = await matchContext(Number(params.id))
    return {
      matchId: match.id,
      tournament: match.tournament.name,
      teams,
      players,
      game: { id: game.id, name: game.name, slug: game.slug },
    }
  }

  async update({ params, request, response }: HttpContext) {
    const { players } = await request.validateUsing(playerMatchStatsValidator)
    await db.transaction(async (trx) => {
      const context = await matchContext(Number(params.id), trx)
      const unique = new Set<number>()
      const allowed = new Set(context.players.map((p) => `${p.teamId}:${p.userId}`))
      const slug = context.game.slug
      const combat = ['valorant', 'counter-strike-2', 'league-of-legends', 'overwatch-2'].includes(
        slug
      )
      const rocket = slug === 'rocket-league'
      for (const player of players) {
        if (unique.has(player.userId) || !allowed.has(`${player.teamId}:${player.userId}`)) {
          throw new Exception('Joueur en double ou non membre des équipes du match.', {
            status: 422,
          })
        }
        if (
          (!combat && (player.kills || player.deaths)) ||
          (!rocket && (player.goals || player.saves)) ||
          (!combat && !rocket && player.assists)
        ) {
          throw new Exception('Statistiques incompatibles avec le jeu.', { status: 422 })
        }
        unique.add(player.userId)
      }
      await trx.from('player_match_stats').where('match_id', context.match.id).delete()
      if (players.length)
        await trx.table('player_match_stats').insert(
          players.map((p) => ({
            match_id: context.match.id,
            user_id: p.userId,
            team_id: p.teamId,
            kills: p.kills,
            deaths: p.deaths,
            assists: p.assists,
            goals: p.goals,
            saves: p.saves,
          }))
        )
    })
    return response.ok({ message: 'Statistiques enregistrées.' })
  }
}
