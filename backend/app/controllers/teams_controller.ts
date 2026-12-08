import Team from '#models/team'
import TeamMember from '#models/team_member'
import { teamValidator } from '#validators/team'
import { updateGameValidator } from '#validators/update_game'
import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'

export default class TeamsController {
  /**
   * Display a list of resource
   */
  async index({}: HttpContext) {
		return await Team.query().orderBy('name').preload('captain')
      .preload('teamMembers', (query) => { query.whereNull('left_at') })
      .preload('tournamentEntries', (query) => { query.preload('tournament') })
	}

  /**
   * Handle form submission for the create action
   */
  async store({ request, auth, response }: HttpContext) {
		// Getting data
		const payload = await request.validateUsing(teamValidator)
		// Getting user
		const user = await auth.getUserOrFail()
		
		// Create team with payload and captainId and teamMember in a transaction
		const team = await db.transaction(async (trx) => {
					const team = await Team.create({...payload, captainId: user.id}, {client: trx})
					await TeamMember.create({teamId: team.id, userId: user.id, joinedAt: DateTime.now()}, {client: trx})
					return team // Object must be returned in order to get it back on the response
		})

		// Return team
		return response.created(team)
	}

  /**
   * Show individual record
   */
  async show({ params }: HttpContext) {
		return await Team.query().where('id', params.id).preload('captain').preload('teamMembers', (query) => {query.whereNull('left_at').preload('user')}).preload('tournamentEntries', (query) =>{query.preload('tournament')} ).firstOrFail()
	}

  /**
   * Handle form submission for the edit action
   */
  async update({ params, request, auth, response }: HttpContext) {
		const team = await Team.findOrFail(params.id)
		const user = await auth.getUserOrFail()
		if (team.captainId !== user.id){
			return response.forbidden({message: "Vous n'êtes pas le capitaine de cette équipe"})
		}
		else {
			const payload = await request.validateUsing(updateGameValidator)
			team.merge(payload)
			await team.save()
		}
		return response.ok(team)
	}

  /**
   * Delete record
   */
  async destroy({ params, auth, response }: HttpContext) {
		const team = await Team.findOrFail(params.id)
		const user = await auth.getUserOrFail()

		if (team.captainId !== user.id){
			return response.forbidden({message: "Vous n'êtes pas autorisé a faire ceci"})
		}
		else{
			await team.delete()
		}
		return response.noContent({message: "Votre équipe a bien été supprimée"})
	}
}