
export default class PredictionScoringService {
  static calculatePoints(
    predictedHome: number,
    predictedAway: number,
    actualHome: number,
    actualAway: number
  ): number {
    // Score exact : 3 points
    if (predictedHome === actualHome && predictedAway === actualAway) {
      return 3
    }

    // Déterminer le résultat du pronostic
    const predictedResult = Math.sign(predictedHome - predictedAway)

    // Déterminer le résultat réel
    const actualResult = Math.sign(actualHome - actualAway)

    // Bon résultat, mais score incorrect : 1 point
    if (predictedResult === actualResult) {
      return 1
    }

    // Mauvais résultat : 0 point
    return 0
  }
}
