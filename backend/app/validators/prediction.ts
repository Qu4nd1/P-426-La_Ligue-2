import vine from '@vinejs/vine'

// Le spectateur choisit l'inscription (équipe) qu'il voit gagner le match.
export const predictionValidator = vine.create({
  predictedWinnerEntryId: vine.number().positive().withoutDecimals(),
})

export const updatePredictionValidator = predictionValidator
