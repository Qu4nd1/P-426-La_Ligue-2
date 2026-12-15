interface ScoredMatch {
  homeEntryId: number | null
  awayEntryId: number | null
  homeScore: number | null
  awayScore: number | null
}

export default class PredictionScoringService {
  static readonly CORRECT_WINNER_POINTS = 3

  /**
   * Vainqueur d'un match terminé, d'après son score.
   * Un forfait est enregistré en 1-0 / 0-1, il a donc aussi un vainqueur.
   */
  static winnerEntryId(match: ScoredMatch): number | null {
    const { homeScore, awayScore } = match
    if (homeScore == null || awayScore == null || homeScore === awayScore) return null
    return homeScore > awayScore ? match.homeEntryId : match.awayEntryId
  }

  static calculatePoints(
    predictedWinnerEntryId: number | null,
    actualWinnerEntryId: number | null
  ): number {
    return actualWinnerEntryId != null && predictedWinnerEntryId === actualWinnerEntryId
      ? PredictionScoringService.CORRECT_WINNER_POINTS
      : 0
  }
}
