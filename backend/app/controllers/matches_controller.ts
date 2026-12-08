import type { HttpContext } from '@adonisjs/core/http'

import Match from '#models/match'
import Tournament from '#models/tournament'
import TournamentEntry from '#models/tournament_entry'
import Prediction from '#models/prediction'
import db from '@adonisjs/lucid/services/db'
import { Exception } from '@adonisjs/core/exceptions'
import PredictionScoringService from '#services/prediction_scoring_service'

import { matchValidator, updateMatchValidator } from '#validators/match'

export default class MatchesController {
  /**
   * Lister les matchs d'un tournoi
   */
  async index({ params }: HttpContext) {
    await Tournament.findOrFail(params.tournament_id)

    return await Match.query()
      .where('tournament_id', params.tournament_id)
      .preload('homeEntry', (query) => {
        query.preload('team')
      })
      .preload('awayEntry', (query) => {
        query.preload('team')
      })
      .orderBy('round_number', 'asc')
  }

  /**
   * Afficher un match
   */
  async show({ params }: HttpContext) {
    return await Match.query()
      .where('tournament_id', params.tournament_id)
      .where('id', params.id)
      .preload('tournament')
      .preload('homeEntry', (query) => {
        query.preload('team')
      })
      .preload('awayEntry', (query) => {
        query.preload('team')
      })
      .firstOrFail()
  }

  /**
   * Créer un match
   */

  async store({ params, request, auth, response }: HttpContext) {
    const user = await auth.getUserOrFail()
    const tournament = await Tournament.findOrFail(params.tournament_id)

    if (tournament.organizerId !== user.id && user.role !== 'admin') {
      return response.forbidden({
        message: "Vous n'êtes pas autorisé à créer un match",
      })
    }

    const payload = await request.validateUsing(matchValidator)

    const homeEntryId = payload.homeEntryId ?? null
    const awayEntryId = payload.awayEntryId ?? null

    // Empêcher une équipe de jouer contre elle-même
    if (homeEntryId !== null && awayEntryId !== null && homeEntryId === awayEntryId) {
      return response.badRequest({
        message: 'Une équipe ne peut pas jouer contre elle-même',
      })
    }

    // Vérifier uniquement les inscriptions renseignées
    for (const entryId of [homeEntryId, awayEntryId]) {
      if (entryId === null) continue

      const entry = await TournamentEntry.findOrFail(entryId)

      if (entry.tournamentId !== tournament.id) {
        return response.badRequest({
          message: 'Les équipes doivent appartenir à ce tournoi',
        })
      }
    }

    const match = await Match.create({
      ...payload,
      homeEntryId,
      awayEntryId,
      tournamentId: tournament.id,
      status: 'scheduled',
    })

    return response.created(match)
  }

  /**
   * Modifier un match
   */

  async update({ params, request, auth, response }: HttpContext) {
    const user = await auth.getUserOrFail()

    const tournament = await Tournament.findOrFail(params.tournament_id)

    // Vérifier les autorisations
    if (tournament.organizerId !== user.id && user.role !== 'admin') {
      return response.forbidden({
        message: "Vous n'êtes pas autorisé à modifier ce match",
      })
    }

    const payload = await request.validateUsing(updateMatchValidator)

    // Modifier le match et les pronostics dans une seule transaction
    const updatedMatch = await db.transaction(async (trx) => {
      const match = await Match.query({ client: trx })
        .where('id', params.id)
        .where('tournament_id', tournament.id)
        .forUpdate()
        .firstOrFail()

      console.log('BRACKET DEBUG', {
        id: match.id,
        nextMatchId: match.nextMatchId,
        nextMatchSlot: match.nextMatchSlot,
        homeEntryId: match.homeEntryId,
        awayEntryId: match.awayEntryId,
      })

      // Empêcher la modification d'un résultat déjà validé
      if (match.status === 'completed') {
        throw new Exception('Ce match est déjà terminé', {
          status: 409,
        })
      }

      const homeScore = payload.homeScore ?? match.homeScore
      const awayScore = payload.awayScore ?? match.awayScore
      const newStatus = payload.status ?? match.status

      // Un match terminé doit avoir deux scores
      if (
        newStatus === 'completed' &&
        (homeScore === null ||
          homeScore === undefined ||
          awayScore === null ||
          awayScore === undefined)
      ) {
        throw new Exception('Les deux scores sont obligatoires pour terminer un match', {
          status: 400,
        })
      }

      // Enregistrer le résultat
      match.merge(payload)
      match.useTransaction(trx)
      await match.save()

      // Calculer les points si le match vient de se terminer
      if (newStatus === 'completed') {
        // Empêcher qu'un match se termine sur une égalité
        if (homeScore === awayScore) {
          throw new Exception('Un match doit avoir un vainqueur pour être terminé', { status: 400 })
        }

        // Déterminer l'inscription gagnante
        const winnerEntryId = homeScore! > awayScore! ? match.homeEntryId : match.awayEntryId

        if (winnerEntryId === null) {
          throw new Exception('Impossible de déterminer le vainqueur', { status: 400 })
        }

        // Transférer le vainqueur vers le match suivant
        if (match.nextMatchId !== null) {
          if (match.nextMatchSlot !== 'home' && match.nextMatchSlot !== 'away') {
            throw new Exception('Le créneau du prochain match est invalide', { status: 400 })
          }

          const nextMatch = await Match.query({ client: trx })
            .where('id', match.nextMatchId)
            .where('tournament_id', tournament.id)
            .forUpdate()
            .firstOrFail()

          if (nextMatch.status === 'completed') {
            throw new Exception('Le match suivant est déjà terminé', { status: 409 })
          }

          if (nextMatch.roundNumber <= match.roundNumber) {
            throw new Exception('Le match suivant doit appartenir à un tour ultérieur', {
              status: 400,
            })
          }

          if (match.nextMatchSlot === 'home') {
            if (nextMatch.homeEntryId !== null && nextMatch.homeEntryId !== winnerEntryId) {
              throw new Exception('La place à domicile est déjà occupée', { status: 409 })
            }

            nextMatch.homeEntryId = winnerEntryId
          } else {
            if (nextMatch.awayEntryId !== null && nextMatch.awayEntryId !== winnerEntryId) {
              throw new Exception("La place à l'extérieur est déjà occupée", { status: 409 })
            }

            nextMatch.awayEntryId = winnerEntryId
          }

          // Enregistrer la qualification
          nextMatch.useTransaction(trx)
          await nextMatch.save()
        }

        // Calculer les points des pronostics
        const predictions = await Prediction.query({ client: trx }).where('match_id', match.id)

        for (const prediction of predictions) {
          prediction.pointsEarned = PredictionScoringService.calculatePoints(
            prediction.predictedHomeScore,
            prediction.predictedAwayScore,
            homeScore!,
            awayScore!
          )

          prediction.useTransaction(trx)
          await prediction.save()
        }
      }

      return match
    })

    return response.ok(updatedMatch)
  }

  /**
   * Supprimer un match
   */
  async destroy({ params, auth, response }: HttpContext) {
    const user = await auth.getUserOrFail()

    const match = await Match.query()
      .where('tournament_id', params.tournament_id)
      .where('id', params.id)
      .firstOrFail()

    const tournament = await Tournament.findOrFail(match.tournamentId)

    // Vérifier les autorisations
    if (tournament.organizerId !== user.id && user.role !== 'admin') {
      return response.forbidden({
        message: "Vous n'êtes pas autorisé à supprimer ce match",
      })
    }

    // Protéger les résultats déjà enregistrés
    if (match.status === 'completed') {
      return response.conflict({
        message: 'Impossible de supprimer un match terminé',
      })
    }

    // Éviter de supprimer les pronostics associés
    const existingPrediction = await Prediction.query().where('match_id', match.id).first()

    if (existingPrediction) {
      return response.conflict({
        message: 'Ce match possède déjà des pronostics',
      })
    }

    await match.delete()

    return response.noContent()
  }
}
