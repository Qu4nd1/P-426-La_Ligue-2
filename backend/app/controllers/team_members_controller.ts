import Team from '#models/team'
import TeamMember from '#models/team_member'
import { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'

export default class TeamMembersController {
  /**
   * Display a list of resource
   */
  async index({params}: HttpContext) {
				return await TeamMember.query().where('team_id', params.teamId ).whereNull('left_at').orderBy('joined_at', 'asc').preload('user')
	}

  /**
   * Handle form submission for the create action
   */
  async store({ auth, params, response }: HttpContext) {
		const user = await auth.getUserOrFail()
		const team = await Team.findOrFail(params.teamId)
		const existingMember = await TeamMember.query().where('team_id', params.teamId).where('user_id', user.id).whereNull('left_at').first()
		if (existingMember){
			return response.conflict({message: "Vous êtes déjà membre de cette équipe"})
		}
		const teamMember = await TeamMember.create({teamId: team.id, userId: user.id, joinedAt: DateTime.now() })
		return response.created(teamMember)
	}

  /**
   * Show individual record
   */
  async show({ params }: HttpContext) {
		return await TeamMember.query().where('team_id', params.teamId).where('user_id', params.userId).whereNull('left_at').preload('user').firstOrFail()
	}

  /**
   * Delete record (updating leave time from player)
   */
  async leave({ params, auth, response }: HttpContext) {
		const user = await auth.getUserOrFail()
		const team = await Team.findOrFail(params.teamId)
		if (team.captainId === user.id){
			return response.forbidden({message: "Vous ne pouvez pas quitter cette équipe en tant que capitaine"})
		}
		const teamMember = await TeamMember.query().where('team_id', params.teamId).where('user_id', user.id).whereNull('left_at').firstOrFail()
		teamMember.leftAt = DateTime.now()
		await teamMember.save()
		return response.noContent()
	}

	async destroy({ params, auth, response }: HttpContext) {
  const team = await Team.findOrFail(params.teamId)
  const user = await auth.getUserOrFail()

  // Vérifier que l'utilisateur est le capitaine
  if (team.captainId !== user.id) {
    return response.forbidden({
      message: "Vous n'êtes pas le capitaine de cette équipe",
    })
  }

  // Empêcher le capitaine de s'exclure lui-même
  if (Number(params.userId) === user.id) {
    return response.forbidden({
      message: "Le capitaine ne peut pas s'exclure lui-même",
    })
  }

  // Rechercher le membre actif à exclure
  const teamMember = await TeamMember.query().where('team_id', team.id).where('user_id', params.userId).whereNull('left_at').firstOrFail()

  // Marquer le départ du membre
  teamMember.leftAt = DateTime.now()
  await teamMember.save()

  return response.noContent()
}
}
