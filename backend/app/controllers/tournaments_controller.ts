import Game from '#models/game'
import db from '@adonisjs/lucid/services/db'
import Tournament from '#models/tournament'
import { tournamentValidator } from '#validators/tournament'
import { updateTournamentValidator } from '#validators/update_tournament'
import type { HttpContext } from '@adonisjs/core/http'

export default class TournamentsController {
  /**
   * Display a list of resource
   */
  async index({}: HttpContext) {
		return await Tournament.query().preload('game').preload('organizer').orderBy('created_at', 'asc')
	}

  /**
   * Handle form submission for the create action
   */
  async store({ request, auth, response }: HttpContext) {
		const payload = await request.validateUsing(tournamentValidator)
   	const user = await auth.getUserOrFail()
	 	await Game.findOrFail(payload.gameId)

		if (payload.registrationDeadline.toMillis() > payload.startsAt.toMillis() || payload.startsAt.toMillis() >= payload.endsAt.toMillis()) {
      return response.badRequest({ message: 'La clôture des inscriptions doit précéder le début, et la fin doit suivre le début.' })
    }
    const tournament = await Tournament.create({...payload, organizerId: user.id})
    return response.created(tournament)
	}

  /**
   * Show individual record
   */
  async show({ params }: HttpContext) {
		return await Tournament.query().where('id', params.id).preload('game').preload('organizer').preload('tournamentEntries', (query) => {query.preload('team')}).firstOrFail()
	}

  /**
   * Handle form submission for the edit action
   */
async update({ params, request, auth, response }: HttpContext) {
  const tournament = await Tournament.findOrFail(params.id)
  const user = await auth.getUserOrFail()

  if (tournament.organizerId !== user.id && user.role !== 'admin') {
    return response.forbidden({
      message: "Vous n'êtes pas autorisé à modifier ce tournoi",
    })
  }

  const payload = await request.validateUsing(updateTournamentValidator)

  if (payload.gameId !== undefined) {
    await Game.findOrFail(payload.gameId)
  }

  tournament.merge(payload)
  await tournament.save()

  return response.ok(tournament)
}

  /**
   * Delete record
   */
  async destroy({ params, auth, response }: HttpContext) {
		const tournament = await Tournament.findOrFail(params.id)
  	const user = await auth.getUserOrFail()

		if(user.id !== tournament.organizerId && user.role !== 'admin'){
			return response.forbidden({message: "Vous n'êtes pas autorisé a faire ceci"})
		}

    await db.transaction(async (trx) => {
      const locked = await Tournament.query({ client: trx }).where('id', tournament.id).forUpdate().firstOrFail()
      await trx.from('matches').where('tournament_id', locked.id).update({ next_match_id: null, next_match_slot: null })
      await trx.from('matches').where('tournament_id', locked.id).delete()
      await trx.from('tournament_entries').where('tournament_id', locked.id).delete()
      await locked.delete()
    })
    return response.noContent()
  }
}
