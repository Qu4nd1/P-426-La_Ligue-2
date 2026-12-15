import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Prediction from '#models/prediction'
import User from '#models/user'
import Match from '#models/match'

export default class extends BaseSeeder {
  async run() {
    const users = await User.all()
    const matches = await Match.query().orderBy('id', 'asc')

    const getUser = (email: string) => users.find((user) => user.email === email)!.id

    // Base de développement : 4 matchs créés par MatchSeeder
    if (matches.length !== 4) {
      throw new Error('Le seeder attend exactement 4 matchs')
    }

    // Inscription à domicile / à l'extérieur du match n° index (vainqueur pronostiqué).
    const home = (index: number) => matches[index].homeEntryId!
    const away = (index: number) => matches[index].awayEntryId!

    await Prediction.createMany([
      { userId: getUser('alex@example.com'), matchId: matches[0].id, predictedWinnerEntryId: home(0) },
      { userId: getUser('sarah@example.com'), matchId: matches[0].id, predictedWinnerEntryId: home(0) },
      { userId: getUser('emma@example.com'), matchId: matches[1].id, predictedWinnerEntryId: away(1) },
      { userId: getUser('lucas@example.com'), matchId: matches[1].id, predictedWinnerEntryId: away(1) },
      { userId: getUser('leo@example.com'), matchId: matches[3].id, predictedWinnerEntryId: home(3) },
      { userId: getUser('chloe@example.com'), matchId: matches[3].id, predictedWinnerEntryId: away(3) },
    ])
  }
}
