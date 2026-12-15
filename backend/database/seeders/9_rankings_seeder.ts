import { BaseSeeder } from '@adonisjs/lucid/seeders'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import Game from '#models/game'
import Team from '#models/team'
import User from '#models/user'
import Tournament from '#models/tournament'
import TournamentEntry from '#models/tournament_entry'
import Match from '#models/match'
import TeamMember from '#models/team_member'

export default class extends BaseSeeder {
  static environment = ['development', 'test']

  async run() {
    const admin = await User.findByOrFail('email', 'alex@example.com')
    const teams = await Promise.all(
      ['PHM', 'NOVA', 'SW', 'TITAN'].map((tag) => Team.findByOrFail('tag', tag))
    )
    const roster = await Promise.all(
      [
        ['lucas', 'sarah', 'enzo'],
        ['emma', 'leo'],
        ['hugo', 'chloe'],
        ['nathan', 'maxime', 'alex'],
      ].map(async (names) =>
        Promise.all(
          names.map(async (name) => (await User.findByOrFail('email', `${name}@example.com`)).id)
        )
      )
    )
    const day = DateTime.fromISO('2027-01-24T14:00:00')

    for (const [slug, name] of [
      ['valorant', 'Valorant — Coupe de démonstration'],
      ['rocket-league', 'Rocket League — Coupe de démonstration'],
    ]) {
      const game = await Game.findByOrFail('slug', slug)
      await db.transaction(async (trx) => {
        if (await Tournament.query({ client: trx }).where('name', name).first()) return
        const tournament = await Tournament.create(
          {
            name,
            description: 'Résultats fictifs pour tester le classement et les statistiques.',
            gameId: game.id,
            organizerId: admin.id,
            maxTeams: 4,
            status: 'completed',
            startsAt: day,
            endsAt: day.plus({ hours: 5 }),
            registrationDeadline: day.minus({ days: 1 }),
          },
          { client: trx }
        )
        const entries = await TournamentEntry.createMany(
          teams.map((team) => ({
            teamId: team.id,
            tournamentId: tournament.id,
            status: 'accepted',
            registeredAt: day.minus({ days: 2 }),
          })),
          { client: trx }
        )
        const rocket = slug === 'rocket-league'
        const scores = rocket
          ? [
              [1, 3],
              [3, 2],
              [2, 3],
            ]
          : [
              [2, 0],
              [1, 2],
              [2, 1],
            ]
        const pairings = rocket
          ? [
              [0, 1],
              [2, 3],
              [1, 2],
            ]
          : [
              [0, 1],
              [2, 3],
              [0, 3],
            ]
        const matches: Match[] = []
        for (let i = 0; i < pairings.length; i++) {
          const [home, away] = pairings[i]
          const [homeScore, awayScore] = scores[i]
          const match = await Match.create(
            {
              tournamentId: tournament.id,
              homeEntryId: entries[home].id,
              awayEntryId: entries[away].id,
              roundNumber: i === 2 ? 2 : 1,
              scheduledAt: day.plus({ hours: i * 2 }),
              homeScore,
              awayScore,
              status: 'completed',
              resultType: 'played',
            },
            { client: trx }
          )
          matches.push(match)
          for (const teamIndex of [home, away]) {
            const members = await TeamMember.query({ client: trx })
              .where('team_id', teams[teamIndex].id)
              .whereIn('user_id', roster[teamIndex])
              .where('joined_at', '<=', day.toJSDate())
              .where((q) => q.whereNull('left_at').orWhere('left_at', '>', day.toJSDate()))
              .orderBy('id')
            const unique = [...new Map(members.map((member) => [member.userId, member])).values()]
            for (const [j, member] of unique.entries()) {
              await trx.table('player_match_stats').insert({
                match_id: match.id,
                team_id: member.teamId,
                user_id: member.userId,
                kills: rocket ? 0 : 18 + ((i * 11 + j * 7 + teamIndex * 5) % 25),
                deaths: rocket ? 0 : 13 + ((i * 7 + j * 4 + teamIndex * 3) % 20),
                assists: rocket ? (i + j + teamIndex) % 4 : 4 + ((i + j * 3 + teamIndex) % 10),
                goals: rocket ? (i * 2 + j + teamIndex) % 5 : 0,
                saves: rocket ? 2 + ((i + j * 2 + teamIndex) % 6) : 0,
              })
            }
          }
        }
        matches[0].nextMatchId = matches[2].id
        matches[0].nextMatchSlot = 'home'
        matches[1].nextMatchId = matches[2].id
        matches[1].nextMatchSlot = 'away'
        await matches[0].save()
        await matches[1].save()
      })
    }
  }
}
