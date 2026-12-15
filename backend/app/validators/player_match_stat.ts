import vine from '@vinejs/vine'

export const playerMatchStatsValidator = vine.create({
  players: vine
    .array(
      vine.object({
        userId: vine.number().positive().withoutDecimals(),
        teamId: vine.number().positive().withoutDecimals(),
        kills: vine.number().min(0).max(100000).withoutDecimals(),
        deaths: vine.number().min(0).max(100000).withoutDecimals(),
        assists: vine.number().min(0).max(100000).withoutDecimals(),
        goals: vine.number().min(0).max(100000).withoutDecimals(),
        saves: vine.number().min(0).max(100000).withoutDecimals(),
      })
    )
    .maxLength(200),
})
