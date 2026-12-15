import type { HttpContext } from '@adonisjs/core/http'

import Match from '#models/match'
import Tournament from '#models/tournament'
import TournamentEntry from '#models/tournament_entry'
import Prediction from '#models/prediction'
import db from '@adonisjs/lucid/services/db'
import { Exception } from '@adonisjs/core/exceptions'
import { advanceWinnerInTransaction, correctWinnerInTransaction, BracketProgressionError } from '#services/bracket_progression_service'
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

      if (entry.tournamentId !== tournament.id || entry.status !== 'accepted') {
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

  async update({ params, request, response }: HttpContext) {
    const payload = await request.validateUsing(updateMatchValidator)
    const updatedMatch = await db.transaction(async (trx) => {
      const tournament = await Tournament.query({ client: trx })
        .where('id', params.tournament_id).forUpdate().firstOrFail()
      const match = await Match.query({ client: trx })
        .where('id', params.id).where('tournament_id', tournament.id).forUpdate().firstOrFail()
      if (payload.action === 'correct_score') {
        if (match.status !== 'completed' || tournament.status === 'cancelled') {
          throw new Exception('Seul un match terminé d’un tournoi non annulé peut être corrigé', { status: 409 })
        }
        if (match.resultType && match.resultType !== 'played') {
          throw new Exception('Un résultat par forfait ne peut pas être corrigé comme un score joué', { status: 409 })
        }
        const { homeScore, awayScore, status, scheduledAt } = payload
        if (homeScore === undefined || awayScore === undefined || status || scheduledAt || homeScore === awayScore) {
          throw new Exception('Deux scores distincts sont nécessaires, sans autre modification', { status: 422 })
        }
        try {
          await correctWinnerInTransaction(trx, match, homeScore, awayScore)
        } catch (error) {
          if (error instanceof BracketProgressionError) throw new Exception(error.message, { status: error.status })
          throw error
        }
        match.merge({ homeScore, awayScore, resultType: 'played' })
        await match.save()
        const predictions = await Prediction.query({ client: trx }).where('match_id', match.id)
        for (const prediction of predictions) {
          prediction.pointsEarned = PredictionScoringService.calculatePoints(
            prediction.predictedHomeScore, prediction.predictedAwayScore, homeScore, awayScore)
          await prediction.save()
        }
        return match
      }
      if (match.status === 'completed') throw new Exception('Ce match est déjà terminé', { status: 409 })
      if (['cancelled', 'completed'].includes(tournament.status ?? '')) {
        throw new Exception('Ce tournoi est fermé', { status: 409 })
      }
      const { action, ...changes } = payload
      if (action && (changes.status || changes.homeScore !== undefined || changes.awayScore !== undefined)) {
        throw new Exception('Une seule action est autorisée', { status: 422 })
      }
      if (changes.status === 'scheduled' && match.status !== 'scheduled') {
        throw new Exception('Utilisez l’action match à rejouer pour réinitialiser le match', { status: 409 })
      }
      if (action === 'replay' || action?.startsWith('forfeit') || changes.status === 'completed' ||
          changes.status === 'ongoing' || changes.homeScore !== undefined || changes.awayScore !== undefined) {
        if (match.homeEntryId == null || match.awayEntryId == null || match.homeEntryId === match.awayEntryId) {
          throw new Exception('Deux équipes distinctes sont nécessaires', { status: 409 })
        }
        const eligible = await TournamentEntry.query({ client: trx }).where('tournament_id', tournament.id)
          .whereIn('id', [match.homeEntryId, match.awayEntryId]).where('status', 'accepted')
        if (eligible.length !== 2) throw new Exception('Les deux équipes doivent être acceptées', { status: 409 })
      }
      if (action === 'replay') {
        match.merge({ status: 'scheduled', homeScore: null, awayScore: null, resultType: null,
          replayCount: (match.replayCount ?? 0) + 1, scheduledAt: changes.scheduledAt ?? null })
        await match.save()
        // Les pronostics redeviennent « en attente » jusqu'au nouveau résultat.
        await trx.from('predictions').where('match_id', match.id).update({ points_earned: null })
        return match
      }
      if (action === 'forfeit_home' || action === 'forfeit_away') {
        match.merge({ status: 'completed', homeScore: action === 'forfeit_home' ? 0 : 1,
          awayScore: action === 'forfeit_away' ? 0 : 1, resultType: action })
      } else {
        // Un score live ne valide pas automatiquement le résultat.
        const { scheduledAt, ...scores } = changes
        match.merge(scores)
        if (scheduledAt) match.scheduledAt = scheduledAt
        if (changes.status === 'completed') match.resultType = 'played'
      }
      if (match.status === 'completed') {
        // Ne jamais perdre un vainqueur si un tour suivant n'est pas relié.
        const later = await Match.query({ client: trx }).where('tournament_id', tournament.id)
          .where('round_number', '>', match.roundNumber).first()
        if (later && match.nextMatchId == null) {
          throw new Exception('Reliez d’abord le bracket existant dans l’administration.', { status: 409 })
        }
        try {
          await advanceWinnerInTransaction(trx, match)
        } catch (error) {
          if (error instanceof BracketProgressionError) throw new Exception(error.message, { status: error.status })
          throw error
        }
        // Attribution automatique des points dès la saisie du résultat (forfait compris).
        const winnerEntryId = PredictionScoringService.winnerEntryId(match)
        const predictions = await Prediction.query({ client: trx }).where('match_id', match.id)
        for (const prediction of predictions) {
          prediction.pointsEarned = PredictionScoringService.calculatePoints(
            prediction.predictedWinnerEntryId, winnerEntryId)
          await prediction.save()
        }
      }
      await match.save()
      if (match.status === 'completed') {
        const remaining = await Match.query({ client: trx }).where('tournament_id', tournament.id)
          .where((q) => q.whereNot('status', 'completed').orWhereNull('status')).first()
        if (!remaining) { tournament.status = 'completed'; await tournament.save() }
        else if (tournament.status !== 'ongoing') { tournament.status = 'ongoing'; await tournament.save() }
      }
      return match
    })
    return response.ok(updatedMatch)
  }

  // Bracket à élimination directe, avec exemptions au premier tour si nécessaire.
  async generateBracket({ params, response }: HttpContext) {
    await db.transaction(async (trx) => {
      const tournament = await Tournament.query({ client: trx }).where('id', params.tournament_id).forUpdate().firstOrFail()
      if (tournament.status !== 'open') throw new Exception('Le tournoi doit être ouvert', { status: 409 })
      if (await Match.query({ client: trx }).where('tournament_id', tournament.id).first()) {
        throw new Exception('Le bracket existe déjà', { status: 409 })
      }
      const entries = await TournamentEntry.query({ client: trx }).where('tournament_id', tournament.id)
        .where('status', 'accepted').orderBy('registered_at', 'asc').orderBy('id', 'asc')
      if (entries.length < 2) throw new Exception('Acceptez au moins deux équipes', { status: 409 })
      if (await TournamentEntry.query({ client: trx }).where('tournament_id', tournament.id).where('status', 'pending').first()) {
        throw new Exception('Traitez toutes les inscriptions en attente avant de générer le bracket', { status: 409 })
      }
      const size = 2 ** Math.ceil(Math.log2(entries.length))
      const rounds = Math.log2(size)
      let next: Match[] = []
      for (let round = rounds; round >= 1; round--) {
        const current: Match[] = []
        for (let i = 0; i < size / 2 ** round; i++) {
          const target = next[Math.floor(i / 2)]
          const slot = i % 2 === 0 ? 'home' : 'away'
          const home = round === 1 ? entries[i] : undefined
          const away = round === 1 ? entries[size - 1 - i] : undefined
          if (round === 1 && home && !away && target) {
            if (slot === 'home') target.homeEntryId = home.id
            else target.awayEntryId = home.id
            await target.save()
            continue
          }
          const match = await Match.create({ tournamentId: tournament.id, roundNumber: round,
            homeEntryId: home?.id ?? null, awayEntryId: away?.id ?? null, status: 'scheduled',
            scheduledAt: round === 1 ? tournament.startsAt : null,
            nextMatchId: target?.id ?? null, nextMatchSlot: target ? slot : null }, { client: trx })
          current.push(match)
        }
        next = current
      }
      tournament.status = 'ongoing'
      await tournament.save()
    })
    return response.created({ message: 'Bracket généré' })
  }

  // Répare les anciens brackets non reliés, uniquement avant les résultats.
  async linkBracket({ params, response }: HttpContext) {
    await db.transaction(async (trx) => {
      const tournament = await Tournament.query({ client: trx }).where('id', params.tournament_id).forUpdate().firstOrFail()
      const matches = await Match.query({ client: trx }).where('tournament_id', tournament.id)
        .orderBy('round_number').orderBy('id').forUpdate()
      if (matches.length < 2 || matches.some(m => m.status !== 'scheduled' || m.nextMatchId != null)) {
        throw new Exception('Seul un bracket non relié et non commencé peut être réparé', { status: 409 })
      }
      const rounds = [...new Set(matches.map(m => m.roundNumber))]
      if (matches.filter(m => m.roundNumber === rounds.at(-1)).length !== 1) {
        throw new Exception('Le dernier tour doit contenir une finale', { status: 409 })
      }
      for (let i = 0; i < rounds.length - 1; i++) {
        const source = matches.filter(m => m.roundNumber === rounds[i])
        const targets = matches.filter(m => m.roundNumber === rounds[i + 1])
        if (source.length !== targets.length * 2) throw new Exception('Structure de bracket incompatible', { status: 409 })
        for (const [index, match] of source.entries()) {
          const target = targets[Math.floor(index / 2)]!
          match.nextMatchId = target.id
          match.nextMatchSlot = index % 2 === 0 ? 'home' : 'away'
          await match.save()
        }
        for (const target of targets) {
          target.homeEntryId = null; target.awayEntryId = null
          await target.save()
          // Les pronostics sur des participants provisoires ne sont plus valides.
          await trx.from('predictions').where('match_id', target.id).delete()
        }
      }
      tournament.status = 'ongoing'; await tournament.save()
    })
    return response.ok({ message: 'Bracket relié' })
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
