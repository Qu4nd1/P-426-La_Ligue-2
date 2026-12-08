
import type { HttpContext } from '@adonisjs/core/http'
import { Exception } from '@adonisjs/core/exceptions'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'

import Tournament from '#models/tournament'
import TournamentEntry from '#models/tournament_entry'
import Team from '#models/team'

export default class TournamentEntriesController {
  /**
   * Liste des équipes inscrites à un tournoi
   */
  async index({ params }: HttpContext) {
    await Tournament.findOrFail(params.tournamentId)

    return await TournamentEntry.query()
      .where('tournament_id', params.tournamentId)
      .preload('team')
      .orderBy('registered_at', 'asc')
  }

  /**
   * Afficher une inscription
   */
  async show({ params }: HttpContext) {
    return await TournamentEntry.query()
      .where('tournament_id', params.tournamentId)
      .where('id', params.id)
      .preload('team')
      .preload('tournament')
      .firstOrFail()
  }

  /**
   * Inscrire une équipe à un tournoi
   */
  async store({ params, auth, response }: HttpContext) {
    const user = await auth.getUserOrFail()

    const team = await Team.findOrFail(params.teamId)

    // Seul le capitaine peut inscrire son équipe
    if (team.captainId !== user.id) {
      return response.forbidden({
        message: "Vous n'êtes pas le capitaine de cette équipe",
      })
    }

    const entry = await db.transaction(async (trx) => {
      // Verrouiller le tournoi pendant l'inscription
      await trx
        .from('tournaments')
        .where('id', params.tournamentId)
        .forUpdate()
        .first()

      const tournament = await Tournament.findOrFail(
        params.tournamentId,
        { client: trx }
      )

      // Vérifier que les inscriptions sont ouvertes
      if (tournament.status !== 'open') {
        throw new Exception('Les inscriptions sont fermées', {
          status: 409,
        })
      }

      // Vérifier la date limite d'inscription
      if (
        tournament.registrationDeadline &&
        tournament.registrationDeadline.toMillis() < DateTime.now().toMillis()
      ) {
        throw new Exception("La date limite d'inscription est dépassée", {
          status: 409,
        })
      }

      // Vérifier que l'équipe n'est pas déjà inscrite
      const existingEntry = await TournamentEntry.query({ client: trx })
        .where('tournament_id', tournament.id)
        .where('team_id', team.id)
        .first()

      if (existingEntry) {
        throw new Exception('Cette équipe est déjà inscrite', {
          status: 409,
        })
      }

      // Vérifier le nombre de participants
      const countResult = await trx
        .from('tournament_entries')
        .where('tournament_id', tournament.id)
        .where('status', 'accepted')
        .count('* as total')
        .first()

      const registeredTeams = Number(countResult?.total ?? 0)

      if (registeredTeams >= tournament.maxTeams) {
        throw new Exception('Ce tournoi est complet', {
          status: 409,
        })
      }

      // Créer l'inscription
      return await TournamentEntry.create(
        {
          tournamentId: tournament.id,
          teamId: team.id,
          status: 'pending',
          registeredAt: DateTime.now(),
        },
        { client: trx }
      )
    })

    return response.created(entry)
  }

  /**
   * Annuler l'inscription d'une équipe
   */
  async destroy({ params, auth, response }: HttpContext) {
    const user = await auth.getUserOrFail()
    const team = await Team.findOrFail(params.teamId)

    if (team.captainId !== user.id) {
      return response.forbidden({
        message: "Vous n'êtes pas autorisé à annuler cette inscription",
      })
    }

    await db.transaction(async (trx) => {
      const tournament = await Tournament.query({ client: trx })
        .where('id', params.tournamentId).forUpdate().firstOrFail()
      if (tournament.status !== 'open') {
        throw new Exception('Les inscriptions sont fermées', { status: 409 })
      }
      const entry = await TournamentEntry.query({ client: trx })
        .where('tournament_id', tournament.id).where('team_id', team.id).firstOrFail()
      const used = await trx.from('matches').where((q) => {
        q.where('home_entry_id', entry.id).orWhere('away_entry_id', entry.id)
      }).first()
      if (used) throw new Exception('Cette équipe est déjà dans le bracket', { status: 409 })
      await entry.delete()
    })
    return response.noContent()
  }

  async review({ params, request, response }: HttpContext) {
    const status = request.input('status')
    if (status !== 'accepted' && status !== 'refused') {
      return response.badRequest({ message: 'Décision invalide' })
    }
    const entry = await db.transaction(async (trx) => {
      const tournament = await Tournament.query({ client: trx })
        .where('id', params.tournamentId).forUpdate().firstOrFail()
      if (tournament.status !== 'open') {
        throw new Exception('Les inscriptions sont fermées', { status: 409 })
      }
      const entry = await TournamentEntry.query({ client: trx })
        .where('tournament_id', tournament.id).where('id', params.id).forUpdate().firstOrFail()
      if (entry.status !== 'pending') throw new Exception('Inscription déjà traitée', { status: 409 })
      if (status === 'accepted') {
        const count = await trx.from('tournament_entries').where('tournament_id', tournament.id)
          .where('status', 'accepted').count('* as total').first()
        if (Number(count?.total ?? 0) >= tournament.maxTeams) {
          throw new Exception('Ce tournoi est complet', { status: 409 })
        }
      }
      entry.status = status
      await entry.save()
      return entry
    })
    return response.ok(entry)
  }
}
