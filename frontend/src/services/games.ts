import { apiClient } from '@/services/api'

// ==================== TYPES ====================

export interface Game {
  id: number
  name: string
  slug?: string
  imageUrl?: string | null
  tournaments?: Tournament[]
}

export interface Tournament {
  id: number
  name: string
  gameId: number
  status?: string | null
  startDate?: string | null
  endDate?: string | null
  registrationDeadline?: string | null
  maxTeams?: number | null
  tournamentEntries?: TournamentEntry[]
}

export interface Team {
  id: number
  name: string
  tag?: string | null
  logoUrl?: string | null
  captainId: number
}

export interface TournamentEntry {
  id: number
  tournamentId: number
  teamId: number
  status?: string | null
  team?: Team
}

// ==================== HELPERS ====================

// Gère les tableaux directs et les réponses enveloppées dans "data"
export function asList<T>(raw: unknown): T[] {
  let value: unknown = raw

  for (let i = 0; i < 3; i++) {
    if (Array.isArray(value)) {
      return value as T[]
    }

    if (value !== null && typeof value === 'object' && 'data' in value) {
      value = (value as { data: unknown }).data
      continue
    }

    break
  }

  return []
}

export function asItem<T>(raw: unknown): T {
  if (raw !== null && typeof raw === 'object' && 'data' in raw) {
    return (raw as { data: T }).data
  }

  return raw as T
}

// ==================== GAMES ====================

export async function listGames(): Promise<Game[]> {
  const response = await apiClient.get('/games')

  return asList<Game>(response.data)
}

export async function getGame(id: number): Promise<Game> {
  const response = await apiClient.get(`/games/${id}`)

  return asItem<Game>(response.data)
}

// ==================== TEAMS ====================

export async function listTeams(): Promise<Team[]> {
  const response = await apiClient.get('/teams')

  return asList<Team>(response.data)
}

// ==================== TOURNAMENT ENTRIES ====================

export async function listTournamentEntries(tournamentId: number): Promise<TournamentEntry[]> {
  const response = await apiClient.get(`/tournaments/${tournamentId}/entries`)

  return asList<TournamentEntry>(response.data)
}

// ==================== REGISTRATION ====================

export async function registerTeam(tournamentId: number, teamId: number): Promise<void> {
  await apiClient.post(
    `/tournaments/${tournamentId}/entries/teams/${teamId}`,
    {},
    {
      headers: {
        'X-Requires-Auth': 'true',
      },
    },
  )
}
