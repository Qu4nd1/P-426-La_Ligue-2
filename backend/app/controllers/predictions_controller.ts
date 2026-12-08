
import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'

import Prediction from '#models/prediction'
import Match from '#models/match'

import {
  predictionValidator,
  updatePredictionValidator,
} from '#validators/prediction'

export default class PredictionsController {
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
   * Créer un pronostic
   */
  async store({ params, request, auth, response }: HttpContext) {
    const user = await auth.getUserOrFail()
    const match = await Match.findOrFail(params.match_id)

    if (match.homeEntryId == null || match.awayEntryId == null) {
      return response.conflict({ message: 'Les participants ne sont pas encore connus' })
    }

    // Vérifier que le match accepte des pronostics
    if (match.status !== 'scheduled') {
      return response.conflict({
        message: 'Les pronostics sont fermés pour ce match',
      })
    }

    // Vérifier que la date du match est définie
    if (!match.scheduledAt) {
      return response.conflict({
        message: "La date du match n'est pas encore définie",
      })
    }

    // Empêcher de pronostiquer après le début du match
    if (match.scheduledAt.toMillis() <= DateTime.now().toMillis()) {
      return response.conflict({
        message: 'Le match a déjà commencé',
      })
    }

    // Vérifier que l'utilisateur n'a pas déjà pronostiqué
    const existingPrediction = await Prediction.query()
      .where('match_id', match.id)
      .where('user_id', user.id)
      .first()

    if (existingPrediction) {
      return response.conflict({
        message: 'Vous avez déjà pronostiqué ce match',
      })
    }

    // Valider les scores
    const payload = await request.validateUsing(predictionValidator)

    // Créer le pronostic
    const prediction = await Prediction.create({
      ...payload,
      matchId: match.id,
      userId: user.id,
      pointsEarned: 0,
    })

    return response.created(prediction)
  }

  /**
   * Modifier son pronostic
   */
  async update({ params, request, auth, response }: HttpContext) {
    const user = await auth.getUserOrFail()

    const prediction = await Prediction.query()
      .where('id', params.id)
      .where('match_id', params.match_id)
      .where('user_id', user.id)
      .firstOrFail()

    const match = await Match.findOrFail(prediction.matchId)

    // Vérifier que les pronostics sont encore ouverts
    if (
      match.status !== 'scheduled' ||
      !match.scheduledAt ||
      match.scheduledAt.toMillis() <= DateTime.now().toMillis()
    ) {
      return response.conflict({
        message: 'Vous ne pouvez plus modifier ce pronostic',
      })
    }

    const payload = await request.validateUsing(updatePredictionValidator)

    prediction.merge(payload)
    await prediction.save()

    return response.ok(prediction)
  }

  /**
   * Supprimer son pronostic
   */
  async destroy({ params, auth, response }: HttpContext) {
    const user = await auth.getUserOrFail()

    const prediction = await Prediction.query()
      .where('id', params.id)
      .where('match_id', params.match_id)
      .where('user_id', user.id)
      .firstOrFail()

    const match = await Match.findOrFail(prediction.matchId)

    // Empêcher la suppression après le début du match
    if (
      match.status !== 'scheduled' ||
      !match.scheduledAt ||
      match.scheduledAt.toMillis() <= DateTime.now().toMillis()
    ) {
      return response.conflict({
        message: 'Vous ne pouvez plus supprimer ce pronostic',
      })
    }

    await prediction.delete()

    return response.noContent()
  }
}
