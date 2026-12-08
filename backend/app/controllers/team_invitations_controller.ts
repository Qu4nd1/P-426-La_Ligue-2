import type { HttpContext } from '@adonisjs/core/http'
import { Exception } from '@adonisjs/core/exceptions'
import { DateTime } from 'luxon'

import db from '@adonisjs/lucid/services/db'

import User from '#models/user'
import Team from '#models/team'
import TeamMember from '#models/team_member'
import TeamInvitation from '#models/team_invitation'

import { createTeamInvitationValidator } from '#validators/team_invitation'

export default class TeamInvitationsController {
  /**
   * GET /teams/:teamId/invitations
   * Liste des invitations envoyées par une équipe.
   */
  async index({ params, auth, response }: HttpContext) {
    const user = await auth.getUserOrFail()
    const team = await Team.findOrFail(params.teamId)

    if (team.captainId !== user.id) {
      return response.forbidden({
        message: 'Seul le capitaine peut consulter les invitations',
      })
    }

    const invitations = await TeamInvitation.query()
      .where('team_id', team.id)
      .preload('user')
      .orderBy('created_at', 'desc')

    return response.ok(invitations)
  }

  /**
   * POST /teams/:teamId/invitations
   * Inviter un joueur grâce à son pseudo.
   */
  async store({ params, request, auth, response }: HttpContext) {
    const user = await auth.getUserOrFail()
    const { username } = await request.validateUsing(createTeamInvitationValidator)

    const targetUser = await User.findBy('username', username)

    if (!targetUser) {
      return response.notFound({
        message: 'Aucun utilisateur ne possède ce pseudo',
      })
    }

    if (targetUser.id === user.id) {
      return response.badRequest({
        message: 'Tu ne peux pas t’inviter toi-même',
      })
    }

    const invitation = await db.transaction(async (trx) => {
      // Verrouiller l'équipe pour éviter deux invitations
      // simultanées au même joueur.
      const team = await Team.query({ client: trx })
        .where('id', params.teamId)
        .forUpdate()
        .firstOrFail()

      if (team.captainId !== user.id) {
        throw new Exception('Seul le capitaine peut inviter des joueurs', { status: 403 })
      }

      // Vérifier si le joueur est déjà membre actif.
      const existingMember = await TeamMember.query({ client: trx })
        .where('team_id', team.id)
        .where('user_id', targetUser.id)
        .whereNull('left_at')
        .first()

      if (existingMember) {
        throw new Exception('Ce joueur est déjà membre de l’équipe', { status: 409 })
      }

      // Vérifier s'il possède déjà une invitation en attente.
      const pendingInvitation = await TeamInvitation.query({
        client: trx,
      })
        .where('team_id', team.id)
        .where('user_id', targetUser.id)
        .where('status', 'pending')
        .first()

      if (pendingInvitation) {
        throw new Exception('Une invitation a déjà été envoyée à ce joueur', { status: 409 })
      }

      return TeamInvitation.create(
        {
          teamId: team.id,
          userId: targetUser.id,
          invitedBy: user.id,
          status: 'pending',
        },
        { client: trx }
      )
    })

    return response.created(invitation)
  }

  /**
   * DELETE /teams/:teamId/invitations/:id
   * Annuler une invitation encore en attente.
   */
  async destroy({ params, auth, response }: HttpContext) {
    const user = await auth.getUserOrFail()

    await db.transaction(async (trx) => {
      const team = await Team.query({ client: trx })
        .where('id', params.teamId)
        .forUpdate()
        .firstOrFail()

      if (team.captainId !== user.id) {
        throw new Exception('Seul le capitaine peut annuler une invitation', { status: 403 })
      }

      const invitation = await TeamInvitation.query({
        client: trx,
      })
        .where('id', params.id)
        .where('team_id', team.id)
        .forUpdate()
        .firstOrFail()

      if (invitation.status !== 'pending') {
        throw new Exception('Cette invitation ne peut plus être annulée', { status: 409 })
      }

      invitation.status = 'cancelled'
      await invitation.save()
    })

    return response.noContent()
  }

  /**
   * GET /account/invitations
   * Invitations reçues par le joueur connecté.
   */
  async received({ auth, response }: HttpContext) {
    const user = await auth.getUserOrFail()

    const invitations = await TeamInvitation.query()
      .where('user_id', user.id)
      .where('status', 'pending')
      .preload('team')
      .orderBy('created_at', 'desc')

    return response.ok(invitations)
  }

  /**
   * PATCH /account/invitations/:id/accept
   * Accepter une invitation et rejoindre l'équipe.
   */
  async accept({ params, auth, response }: HttpContext) {
    const user = await auth.getUserOrFail()

    const invitation = await db.transaction(async (trx) => {
      // Sérialiser les acceptations de cet utilisateur.
      await User.query({ client: trx }).where('id', user.id).forUpdate().firstOrFail()

      const pending = await TeamInvitation.query({ client: trx })
        .where('id', params.id)
        .where('user_id', user.id)
        .forUpdate()
        .firstOrFail()

      if (pending.status !== 'pending') {
        throw new Exception('Cette invitation n’est plus disponible', { status: 409 })
      }

      // Vérifier que l'équipe existe toujours.
      await Team.query({ client: trx }).where('id', pending.teamId).firstOrFail()

      // Chercher une éventuelle ancienne adhésion.
      const existingMember = await TeamMember.query({
        client: trx,
      })
        .where('team_id', pending.teamId)
        .where('user_id', user.id)
        .first()

      if (existingMember && existingMember.leftAt === null) {
        throw new Exception('Tu es déjà membre de cette équipe', { status: 409 })
      }

      if (existingMember) {
        // Le joueur avait quitté l'équipe :
        // on réactive son adhésion.
        existingMember.leftAt = null
        existingMember.joinedAt = DateTime.now()
        await existingMember.save()
      } else {
        // Nouvelle adhésion.
        await TeamMember.create(
          {
            teamId: pending.teamId,
            userId: user.id,
            joinedAt: DateTime.now(),
          },
          { client: trx }
        )
      }

      pending.status = 'accepted'
      await pending.save()

      return pending
    })

    return response.ok({
      message: 'Tu as rejoint l’équipe avec succès',
      invitation,
    })
  }

  /**
   * PATCH /account/invitations/:id/decline
   * Refuser une invitation.
   */
  async decline({ params, auth, response }: HttpContext) {
    const user = await auth.getUserOrFail()

    const invitation = await db.transaction(async (trx) => {
      const pending = await TeamInvitation.query({ client: trx })
        .where('id', params.id)
        .where('user_id', user.id)
        .forUpdate()
        .firstOrFail()

      if (pending.status !== 'pending') {
        throw new Exception('Cette invitation n’est plus disponible', { status: 409 })
      }

      pending.status = 'declined'
      await pending.save()

      return pending
    })

    return response.ok({
      message: 'Invitation refusée',
      invitation,
    })
  }
}
