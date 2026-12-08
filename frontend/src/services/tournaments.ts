import { api } from '@/services/api'

export interface Game {
  id: number
  name: string
  slug?: string
  imageUrl?: string | null
}

export interface Team {
  id: number
  name: string
  tag?: string
  logoUrl?: string | null
}

export interface Entry {
  id: number
  teamId?: number
  team?: Team
  status?: string | null
}

export interface Tournament {
  id: number
  name: string
  description?: string | null
  status: string
  maxTeams: number
  startsAt: string
  endsAt?: string | null
  registrationDeadline?: string | null
  gameId?: number
  game?: Game
  tournamentEntries?: Entry[]
}

export interface TournamentMatch {
  id: number
  tournamentId?: number
  roundNumber: number
  scheduledAt?: string | null
  status: string
  homeScore?: number | null
  awayScore?: number | null
  homeEntryId?: number | null
  awayEntryId?: number | null
  nextMatchId?: number | null
  nextMatchSlot?: 'home' | 'away' | null
  resultType?: 'played' | 'forfeit_home' | 'forfeit_away' | null
  replayCount?: number
  homeEntry?: Entry | null
  awayEntry?: Entry | null
}

type Wrapped<T> = T | { data: T } | { data: { data: T } }

function unwrap<T>(result: Wrapped<T>): T {
  if (typeof result === 'object' && result !== null && 'data' in result) {
    const inner = result.data
    if (typeof inner === 'object' && inner !== null && 'data' in inner) {
      return inner.data as T
    }
    return inner as T
  }
  return result as T
}

function unwrapList<T>(result: unknown): T[] {
  const payload = unwrap(result as Wrapped<unknown>)
  if (Array.isArray(payload)) return payload as T[]
  if (payload && typeof payload === 'object' && 'data' in payload && Array.isArray(payload.data)) {
    return payload.data as T[]
  }
  return []
}

export async function listTournaments(): Promise<Tournament[]> {
  return unwrapList<Tournament>(await api<unknown>('/tournaments'))
}

export async function getTournament(id: number): Promise<Tournament> {
  return unwrap<Tournament>(await api<Wrapped<Tournament>>(`/tournaments/${id}`))
}

export async function getTournamentMatches(id: number): Promise<TournamentMatch[]> {
  return unwrapList<TournamentMatch>(await api<unknown>(`/tournaments/${id}/matches`))
}

export async function getTournamentEntries(id: number): Promise<Entry[]> {
  return unwrapList<Entry>(await api<unknown>(`/tournaments/${id}/entries`))
}
