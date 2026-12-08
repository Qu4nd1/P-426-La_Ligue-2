import vine from '@vinejs/vine'

export const predictionValidator = vine.create({
  predictedHomeScore: vine.number().min(0).withoutDecimals(),
  predictedAwayScore: vine.number().min(0).withoutDecimals(),
})

export const updatePredictionValidator = vine.create({
  predictedHomeScore: vine.number().min(0).withoutDecimals().optional(),
  predictedAwayScore: vine.number().min(0).withoutDecimals().optional(),
})
