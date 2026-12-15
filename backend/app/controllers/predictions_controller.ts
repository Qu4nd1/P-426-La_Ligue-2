import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'

import Prediction from '#models/prediction'
import Match from '#models/match'

import { predictionValidator, updatePredictionValidator } from '#validators/prediction'

/**
 * Raison pour laquelle un match n'accepte pas (ou plus) de pronostic, sinon null.
 * Le pronostic est possible jusqu'au début du match, début non inclus.
 */
function closedReason(match: Match): string | null {
  if (match.homeEntryId == null || match.awayEntryId == null) {
    return 'Les participants ne sont pas encore connus'
  }
  if (match.status !== 'scheduled') return 'Les pronostics sont fermés pour ce match'
  if (!match.scheduledAt) return "La date du match n'est pas encore définie"
  if (match.scheduledAt.toMillis() <= DateTime.now().toMillis()) return 'Le match a déjà commencé'
  return null
}

// Le vainqueur pronostiqué doit être l'une des deux inscriptions du match.
function isParticipant(match: Match, entryId: number) {
  return entryId === match.homeEntryId || entryId === match.awayEntryId
}

// Violation de la contrainte unique (user_id, match_id).
// Codes MySQL, SQLite et PostgreSQL : le projet peut changer de base.
function isDuplicateError(error: unknown) {
  const code = (error as { code?: string } | null)?.code
  return code === 'ER_DUP_ENTRY' || code === 'SQLITE_CONSTRAINT_UNIQUE' || code === '23505'
}

export default class PredictionsController {
  /**
   * Tous mes pronostics, avec mon total de points
   */
  async mine({ auth }: HttpContext) {
    const user = await auth.getUserOrFail()

    const predictions = await Prediction.query()
      .where('user_id', user.id)
      .preload('match', (query) => {
        query
          .preload('tournament')
          .preload('homeEntry', (entry) => entry.preload('team'))
          .preload('awayEntry', (entry) => entry.preload('team'))
      })
      .orderBy('created_at', 'desc')

    // Les pronostics pas encore évalués (null) ne comptent pas.
    const totalPoints = predictions.reduce((sum, p) => sum + (p.pointsEarned ?? 0), 0)

    return { totalPoints, predictions }
  }

  /**
   * Lister ses pronostics pour un match
   */
  async index({ params, auth }: HttpContext) {
    const user = await auth.getUserOrFail()

    await Match.findOrFail(params.match_id)

    return await Prediction.query()
      .where('match_id', params.match_id)
      .where('user_id', user.id)
      .preload('match')
      .orderBy('created_at', 'desc')
  }

  /**
   * Afficher un de ses pronostics
   */
  async show({ params, auth }: HttpContext) {
    const user = await auth.getUserOrFail()

    return await Prediction.query()
      .where('id', params.id)
      .where('match_id', params.match_id)
      .where('user_id', user.id)
      .preload('match')
      .firstOrFail()
  }

  /**
   * Pronostiquer le vainqueur d'un match (1 pronostic par match et par spectateur)
   */
  async store({ params, request, auth, response }: HttpContext) {
    const user = await auth.getUserOrFail()
    const match = await Match.findOrFail(params.match_id)

    const reason = closedReason(match)
    if (reason) return response.conflict({ message: reason })

    // Un seul pronostic par match : pour changer d'avis, il faut passer par update.
    const existingPrediction = await Prediction.query()
      .where('match_id', match.id)
      .where('user_id', user.id)
      .first()

    if (existingPrediction) {
      return response.conflict({ message: 'Vous avez déjà pronostiqué ce match' })
    }

    const { predictedWinnerEntryId } = await request.validateUsing(predictionValidator)

    if (!isParticipant(match, predictedWinnerEntryId)) {
      return response.unprocessableEntity({
        message: 'Le vainqueur doit être une des deux équipes du match',
      })
    }

    try {
      const prediction = await Prediction.create({
        predictedWinnerEntryId,
        matchId: match.id,
        userId: user.id,
        // null = pas encore évalué ; les points sont attribués à la saisie du résultat.
        pointsEarned: null,
      })
      return response.created(prediction)
    } catch (error) {
      // Deux requêtes simultanées : la contrainte unique (user_id, match_id) tranche.
      if (isDuplicateError(error)) {
        return response.conflict({ message: 'Vous avez déjà pronostiqué ce match' })
      }
      throw error
    }
  }

  /**
   * Modifier son pronostic, jusqu'au début du match seulement
   */
  async update({ params, request, auth, response }: HttpContext) {
    const user = await auth.getUserOrFail()

    const prediction = await Prediction.query()
      .where('id', params.id)
      .where('match_id', params.match_id)
      .where('user_id', user.id)
      .firstOrFail()

    const match = await Match.findOrFail(prediction.matchId)

    // Mêmes règles qu'à la création : plus aucun changement une fois le match commencé.
    if (closedReason(match)) {
      return response.conflict({ message: 'Vous ne pouvez plus modifier ce pronostic' })
    }

    const { predictedWinnerEntryId } = await request.validateUsing(updatePredictionValidator)

    if (!isParticipant(match, predictedWinnerEntryId)) {
      return response.unprocessableEntity({
        message: 'Le vainqueur doit être une des deux équipes du match',
      })
    }

    prediction.predictedWinnerEntryId = predictedWinnerEntryId
    await prediction.save()

    return response.ok(prediction)
  }

  /**
   * Supprimer son pronostic, jusqu'au début du match seulement
   */
  async destroy({ params, auth, response }: HttpContext) {
    const user = await auth.getUserOrFail()

    const prediction = await Prediction.query()
      .where('id', params.id)
      .where('match_id', params.match_id)
      .where('user_id', user.id)
      .firstOrFail()

    const match = await Match.findOrFail(prediction.matchId)

    if (closedReason(match)) {
      return response.conflict({ message: 'Vous ne pouvez plus supprimer ce pronostic' })
    }

    await prediction.delete()

    return response.noContent()
  }
}
