import { api } from '@/services/api'
import type { Tournament, TournamentMatch } from '@/services/tournaments'

export const CORRECT_WINNER_POINTS = 3

export interface Prediction {
  id: number
  matchId: number
  userId: number
  predictedWinnerEntryId: number
  /** null tant que le résultat du match n'a pas été saisi */
  pointsEarned: number | null
  createdAt?: string
  updatedAt?: string | null
  match?: TournamentMatch & { tournament?: Tournament }
}

export interface MyPredictions {
  totalPoints: number
  predictions: Prediction[]
}

/** Un match accepte un pronostic jusqu'à son début (non inclus). */
export function isPredictionOpen(match: TournamentMatch, now = Date.now()): boolean {
  if (match.status !== 'scheduled' || !match.scheduledAt) return false
  const home = match.homeEntryId ?? match.homeEntry?.id
  const away = match.awayEntryId ?? match.awayEntry?.id
  if (home == null || away == null) return false
  return new Date(match.scheduledAt).getTime() > now
}

export async function listMyPredictions(): Promise<MyPredictions> {
  return api<MyPredictions>('/account/predictions', { authenticated: true })
}

export async function createPrediction(matchId: number, predictedWinnerEntryId: number) {
  return api<Prediction>(`/matches/${matchId}/predictions`, {
    method: 'POST',
    body: { predictedWinnerEntryId },
    authenticated: true,
  })
}

export async function updatePrediction(
  matchId: number,
  predictionId: number,
  predictedWinnerEntryId: number,
) {
  return api<Prediction>(`/matches/${matchId}/predictions/${predictionId}`, {
    method: 'PUT',
    body: { predictedWinnerEntryId },
    authenticated: true,
  })
}

export async function deletePrediction(matchId: number, predictionId: number) {
  await api<void>(`/matches/${matchId}/predictions/${predictionId}`, {
    method: 'DELETE',
    authenticated: true,
  })
}
