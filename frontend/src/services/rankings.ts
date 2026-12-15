import { api } from '@/services/api'

export interface TeamRanking {
  id: number
  rank: number | null
  name: string
  tag: string
  logoUrl: string | null
  played: number
  wins: number
  draws: number
  losses: number
  scoreFor: number
  scoreAgainst: number
  difference: number
  points: number
  winRate: number
}

export interface PlayerRanking {
  id: number
  rank: number
  username: string
  avatarUrl: string | null
  teams: string[]
  played: number
  wins: number
  draws: number
  losses: number
  winRate: number
  kills: number
  deaths: number
  assists: number
  goals: number
  saves: number
  kd: number | null
}

export interface PlayerMatchStat {
  userId: number
  teamId: number
  username: string
  participated: boolean
  kills: number
  deaths: number
  assists: number
  goals: number
  saves: number
}

export interface MatchStatistics {
  matchId: number
  tournament: string
  game: { id: number; name: string; slug: string }
  teams: { id: number; name: string }[]
  players: PlayerMatchStat[]
}

export function getRankings(gameId: number | null) {
  return api<{ teams: TeamRanking[]; players: PlayerRanking[] }>(
    `/rankings${gameId === null ? '' : `?gameId=${gameId}`}`,
  )
}

export function getMatchStatistics(matchId: number) {
  return api<MatchStatistics>(`/matches/${matchId}/statistics`, { authenticated: true })
}

export function saveMatchStatistics(matchId: number, players: PlayerMatchStat[]) {
  return api(`/matches/${matchId}/statistics`, {
    method: 'PUT',
    authenticated: true,
    body: {
      players: players
        .filter((p) => p.participated)
        .map(({ userId, teamId, kills, deaths, assists, goals, saves }) => ({
          userId,
          teamId,
          kills,
          deaths,
          assists,
          goals,
          saves,
        })),
    },
  })
}

export const combatGames = ['valorant', 'counter-strike-2', 'league-of-legends', 'overwatch-2']
