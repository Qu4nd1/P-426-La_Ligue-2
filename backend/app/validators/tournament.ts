import vine from '@vinejs/vine'

export const tournamentValidator = vine.create({
  name: vine.string().minLength(3).maxLength(100),
  description: vine.string().optional(),
  gameId: vine.number().positive().withoutDecimals(),
  maxTeams: vine.enum([4, 8, 16, 32]),
  status: vine.enum(['draft', 'open', 'ongoing', 'completed', 'cancelled']).optional(),
  registrationDeadline: vine.date({ formats: ['iso8601'] }),
  startsAt: vine.date({ formats: ['iso8601'] }),
  endsAt: vine.date({ formats: ['iso8601'] }),
})
