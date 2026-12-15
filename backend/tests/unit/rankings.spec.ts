import { test } from '@japa/runner'
import {
  rankPlayers,
  rankTeams,
  type PlayerPerformance,
  type Result,
} from '#services/rankings_service'

const teams = [
  { id: 1, name: 'Phantom', tag: 'PHM', logoUrl: null },
  { id: 2, name: 'Nova', tag: 'NOVA', logoUrl: null },
  { id: 3, name: 'Shadow', tag: 'SW', logoUrl: null },
  { id: 4, name: 'Titan', tag: 'TITAN', logoUrl: null },
]

const matches: Result[] = [
  { id: 1, homeTeamId: 1, awayTeamId: 2, homeScore: 2, awayScore: 0, resultType: 'played' },
  { id: 2, homeTeamId: 2, awayTeamId: 3, homeScore: 0, awayScore: 1, resultType: 'forfeit_home' },
  { id: 3, homeTeamId: 1, awayTeamId: 3, homeScore: 1, awayScore: 1, resultType: 'played' },
]

const stat: PlayerPerformance = {
  matchId: 1,
  userId: 10,
  teamId: 1,
  username: 'LuKa',
  avatarUrl: null,
  kills: 20,
  deaths: 10,
  assists: 5,
  goals: 0,
  saves: 0,
}

test.group('Rankings', () => {
  test('calcule les points, les forfaits, les scores et les équipes non classées', ({ assert }) => {
    const rows = rankTeams(teams, matches)
    assert.deepEqual(
      rows.map((t) => [t.id, t.rank, t.points, t.difference, t.winRate]),
      [
        [1, 1, 4, 2, 50],
        [3, 2, 4, 1, 50],
        [2, 3, 0, -3, 0],
        [4, null, 0, 0, 0],
      ]
    )
    assert.equal(rows[0].draws, 1)
    assert.equal(rows[2].losses, 2)
  })

  test('ne compte que les participations valides et ignore les forfaits et doublons', ({
    assert,
  }) => {
    const rows = rankPlayers(teams, matches, [
      stat,
      stat,
      { ...stat, matchId: 3, kills: 15, deaths: 5, assists: 3 },
      { ...stat, matchId: 2, teamId: 2 },
      { ...stat, matchId: 99 },
      { ...stat, userId: 11, teamId: 4 },
      { ...stat, userId: 12, teamId: 2, kills: 2, deaths: 0 },
    ])
    assert.lengthOf(rows, 2)
    assert.deepEqual(
      [rows[0].played, rows[0].wins, rows[0].draws, rows[0].kills, rows[0].kd, rows[0].winRate],
      [2, 1, 1, 35, 2.33, 50]
    )
    assert.isNull(rows[1].kd)
    assert.equal(rows[1].losses, 1)
  })

  test('gère une base vide', ({ assert }) => {
    assert.isTrue(rankTeams(teams, []).every((t) => t.rank === null && t.points === 0))
    assert.deepEqual(rankPlayers(teams, [], [stat]), [])
  })
})
