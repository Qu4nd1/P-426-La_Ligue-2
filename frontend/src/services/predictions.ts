import { api } from '@/services/api'
import type { Tournament, TournamentMatch } from '@/services/tournaments'

// Doit rester aligné avec PredictionScoringService.CORRECT_WINNER_POINTS (backend).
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

// Tous les pronostics de l'utilisateur connecté, avec son total de points.
export async function listMyPredictions(): Promise<MyPredictions> {
  return api<MyPredictions>('/account/predictions', { authenticated: true })
}

// Premier pronostic sur un match (409 si l'utilisateur a déjà pronostiqué).
export async function createPrediction(matchId: number, predictedWinnerEntryId: number) {
  return api<Prediction>(`/matches/${matchId}/predictions`, {
    method: 'POST',
    body: { predictedWinnerEntryId },
    authenticated: true,
  })
}

// Changer d'avis, possible jusqu'au début du match.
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

// Retirer son pronostic, possible jusqu'au début du match.
export async function deletePrediction(matchId: number, predictionId: number) {
  await api<void>(`/matches/${matchId}/predictions/${predictionId}`, {
    method: 'DELETE',
    authenticated: true,
  })
}
