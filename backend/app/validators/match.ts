import vine from '@vinejs/vine'

export const matchValidator = vine.create({
  homeEntryId: vine.number().positive().optional().nullable(),
  awayEntryId: vine.number().positive().optional().nullable(),
  roundNumber: vine.number().min(1).withoutDecimals(),
  scheduledAt: vine.date({ formats: ['iso8601'] }).optional(),
})

export const updateMatchValidator = vine.create({
  scheduledAt: vine.date({ formats: ['iso8601'] }).optional(),
  homeScore: vine.number().min(0).withoutDecimals().optional(),
  awayScore: vine.number().min(0).withoutDecimals().optional(),
  status: vine.enum(['scheduled', 'ongoing', 'completed']).optional(),
  action: vine.enum(['forfeit_home', 'forfeit_away', 'replay', 'correct_score']).optional(),
})
