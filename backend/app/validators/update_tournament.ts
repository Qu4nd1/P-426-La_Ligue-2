import vine from '@vinejs/vine'

export const updateTournamentValidator = vine.create({
  name: vine.string().minLength(3).maxLength(100).optional(),
  description: vine.string().optional(),
  gameId: vine.number().positive().withoutDecimals().optional(),
  maxTeams: vine.number().min(2).withoutDecimals().optional(),
  status: vine.enum(['draft', 'open', 'ongoing', 'completed', 'cancelled']).optional(),
  registrationDeadline: vine.date({ formats: ['iso8601'] }).optional(),
  startsAt: vine.date({ formats: ['iso8601'] }).optional(),
  endsAt: vine.date({ formats: ['iso8601'] }).optional(),
})