export type TeamInfo = { id: number; name: string; tag: string; logoUrl: string | null }
export type Result = {
  id: number
  homeTeamId: number
  awayTeamId: number
  homeScore: number
  awayScore: number
  resultType: string | null
}
export type PlayerPerformance = {
  matchId: number
  userId: number
  teamId: number
  username: string
  avatarUrl: string | null
  kills: number
  deaths: number
  assists: number
  goals: number
  saves: number
}

export function isValidResult(match: Result) {
  return (
    match.homeTeamId !== match.awayTeamId &&
    Number.isInteger(match.homeScore) &&
    Number.isInteger(match.awayScore) &&
    match.homeScore >= 0 &&
    match.awayScore >= 0
  )
}

export function isPlayed(match: Result) {
  return isValidResult(match) && (match.resultType === 'played' || match.resultType === null)
}

function rate(wins: number, played: number) {
  return played ? Math.round((wins / played) * 1000) / 10 : 0
}

export function rankTeams(teams: TeamInfo[], matches: Result[]) {
  const rows = new Map(
    teams.map((team) => [
      team.id,
      {
        ...team,
        played: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        scoreFor: 0,
        scoreAgainst: 0,
        points: 0,
        difference: 0,
        winRate: 0,
      },
    ])
  )

  for (const match of matches.filter(isValidResult)) {
    const home = rows.get(match.homeTeamId)
    const away = rows.get(match.awayTeamId)
    if (!home || !away) continue

    for (const [team, scored, conceded] of [
      [home, match.homeScore, match.awayScore],
      [away, match.awayScore, match.homeScore],
    ] as const) {
      team.played++
      team.scoreFor += scored
      team.scoreAgainst += conceded
      if (scored > conceded) {
        team.wins++
        team.points += 3
      } else if (scored === conceded) {
        team.draws++
        team.points++
      } else team.losses++
      team.difference = team.scoreFor - team.scoreAgainst
      team.winRate = rate(team.wins, team.played)
    }
  }

  return [...rows.values()]
    .sort(
      (a, b) =>
        Number(b.played > 0) - Number(a.played > 0) ||
        b.points - a.points ||
        b.difference - a.difference ||
        b.wins - a.wins ||
        a.name.localeCompare(b.name) ||
        a.id - b.id
    )
    .map((team, index) => ({ ...team, rank: team.played ? index + 1 : null }))
}

export function rankPlayers(
  teams: TeamInfo[],
  matches: Result[],
  performances: PlayerPerformance[]
) {
  const teamNames = new Map(teams.map((team) => [team.id, team.name]))
  const results = new Map(matches.filter(isPlayed).map((match) => [match.id, match]))
  const rows = new Map<
    number,
    {
      id: number
      username: string
      avatarUrl: string | null
      teams: Set<string>
      played: number
      wins: number
      draws: number
      losses: number
      kills: number
      deaths: number
      assists: number
      goals: number
      saves: number
    }
  >()
  const counted = new Set<string>()

  for (const stat of performances) {
    const match = results.get(stat.matchId)
    const key = `${stat.matchId}:${stat.userId}`
    if (!match || counted.has(key) || ![match.homeTeamId, match.awayTeamId].includes(stat.teamId))
      continue
    counted.add(key)
    const row = rows.get(stat.userId) ?? {
      id: stat.userId,
      username: stat.username,
      avatarUrl: stat.avatarUrl,
      teams: new Set<string>(),
      played: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      kills: 0,
      deaths: 0,
      assists: 0,
      goals: 0,
      saves: 0,
    }
    const team = teamNames.get(stat.teamId)
    if (team) row.teams.add(team)
    const home = stat.teamId === match.homeTeamId
    const score = home ? match.homeScore : match.awayScore
    const opponent = home ? match.awayScore : match.homeScore
    row.played++
    if (score > opponent) row.wins++
    else if (score === opponent) row.draws++
    else row.losses++
    row.kills += stat.kills
    row.deaths += stat.deaths
    row.assists += stat.assists
    row.goals += stat.goals
    row.saves += stat.saves
    rows.set(stat.userId, row)
  }

  return [...rows.values()]
    .sort(
      (a, b) =>
        b.wins - a.wins ||
        rate(b.wins, b.played) - rate(a.wins, a.played) ||
        b.played - a.played ||
        a.username.localeCompare(b.username) ||
        a.id - b.id
    )
    .map((row, index) => ({
      ...row,
      teams: [...row.teams].sort(),
      rank: index + 1,
      winRate: rate(row.wins, row.played),
      kd: row.deaths ? Math.round((row.kills / row.deaths) * 100) / 100 : null,
    }))
}
