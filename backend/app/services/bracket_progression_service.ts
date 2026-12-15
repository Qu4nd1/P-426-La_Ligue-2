import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'

export type BracketSlot = 'home' | 'away'

export class BracketProgressionError extends Error {
  constructor(message: string, public readonly status = 409) {
    super(message)
    this.name = 'BracketProgressionError'
  }
}

type MatchRow = {
  id: number
  tournament_id: number
  round_number: number
  home_entry_id: number | null
  away_entry_id: number | null
  home_score: number | null
  away_score: number | null
  status: string
  next_match_id: number | null
  next_match_slot: BracketSlot | null
}

/** Call inside the SAME transaction as match update and prediction scoring. */
export async function advanceWinnerInTransaction(
  trx: TransactionClientContract,
  match: {
    id: number; tournamentId: number; roundNumber: number
    status: string | null; homeEntryId: number | null; awayEntryId: number | null
    homeScore: number | null; awayScore: number | null
  }
): Promise<void> {
  if (match.status !== 'completed') return
  const { homeScore, awayScore } = match
  if (homeScore == null || awayScore == null ||
      !Number.isInteger(homeScore) || !Number.isInteger(awayScore) ||
      homeScore < 0 || awayScore < 0) {
    throw new BracketProgressionError('Scores invalides.', 422)
  }
  if (homeScore === awayScore) {
    throw new BracketProgressionError('Un vainqueur est obligatoire.', 422)
  }
  if (match.homeEntryId == null || match.awayEntryId == null) {
    throw new BracketProgressionError('Participants incomplets.')
  }
  const source = await trx.from('matches')
    .where('id', match.id).where('tournament_id', match.tournamentId)
    .first() as MatchRow | undefined
  if (!source) throw new BracketProgressionError('Match introuvable.', 404)
  if (source.next_match_id == null) return // finale
  const slot = source.next_match_slot
  if (slot !== 'home' && slot !== 'away') {
    throw new BracketProgressionError('Destination non configurée.')
  }
  const winner = homeScore > awayScore ? match.homeEntryId : match.awayEntryId
  const next = await trx.from('matches').where('id', source.next_match_id)
    .forUpdate().first() as MatchRow | undefined
  if (!next || next.tournament_id !== match.tournamentId ||
      next.round_number <= match.roundNumber) {
    throw new BracketProgressionError('Liaison bracket invalide.')
  }
  if (next.status !== 'scheduled') {
    throw new BracketProgressionError('Le match suivant est déjà terminé.')
  }
  const col = slot === 'home' ? 'home_entry_id' : 'away_entry_id'
  const other = slot === 'home' ? 'away_entry_id' : 'home_entry_id'
  if (next[col] != null && next[col] !== winner) {
    throw new BracketProgressionError('Place déjà occupée dans le match suivant.')
  }
  if (next[other] === winner) {
    throw new BracketProgressionError('Équipe déjà présente dans le match suivant.')
  }
  await trx.from('matches').where('id', next.id).update({ [col]: winner })
}

/** Configure a source match to feed the home or away slot of a later round. */
export async function connectBracketMatch(
  tournamentId: number,
  sourceId: number,
  targetId: number,
  slot: BracketSlot
) {
  if (slot !== 'home' && slot !== 'away') {
    throw new BracketProgressionError('slot doit être home ou away.', 422)
  }
  await db.transaction(async trx => {
    const source = await trx.from('matches').where('id', sourceId)
      .where('tournament_id', tournamentId).forUpdate().first() as MatchRow | undefined
    const target = await trx.from('matches').where('id', targetId)
      .where('tournament_id', tournamentId).forUpdate().first() as MatchRow | undefined

    if (!source || !target) throw new BracketProgressionError('Match introuvable.', 404)
    if (source.id === target.id || target.round_number <= source.round_number) {
      throw new BracketProgressionError('Le match cible doit être dans un tour ultérieur.')
    }
    if (source.status === 'completed') {
      throw new BracketProgressionError('La liaison doit être créée avant de terminer le match.')
    }
    if (source.next_match_id != null &&
      (source.next_match_id !== targetId || source.next_match_slot !== slot)) {
      throw new BracketProgressionError('Ce match possède déjà une autre liaison.')
    }

    const occupied = await trx.from('matches')
      .where('tournament_id', tournamentId)
      .where('next_match_id', targetId)
      .where('next_match_slot', slot)
      .whereNot('id', sourceId)
      .first()

    if (occupied) throw new BracketProgressionError('Cette place est déjà réservée à un autre match.')
    if (target.status === 'completed') throw new BracketProgressionError('Le match cible est terminé.')

    await trx.from('matches').where('id', sourceId).update({
      next_match_id: targetId,
      next_match_slot: slot,
    })
  })
}

export async function correctWinnerInTransaction(
  trx: TransactionClientContract,
  match: {
    id: number; tournamentId: number; roundNumber: number
    homeEntryId: number | null; awayEntryId: number | null
    homeScore: number | null; awayScore: number | null
    nextMatchId: number | null; nextMatchSlot: BracketSlot | null
  },
  homeScore: number,
  awayScore: number
): Promise<void> {
  if (!Number.isInteger(homeScore) || !Number.isInteger(awayScore) ||
      homeScore < 0 || awayScore < 0 || homeScore === awayScore) {
    throw new BracketProgressionError('Deux scores valides et un vainqueur sont obligatoires.', 422)
  }
  if (match.homeEntryId == null || match.awayEntryId == null || match.homeEntryId === match.awayEntryId ||
      match.homeScore == null || match.awayScore == null || match.homeScore === match.awayScore) {
    throw new BracketProgressionError('Le résultat précédent ou les participants sont invalides.')
  }
  const previousWinner = match.homeScore > match.awayScore ? match.homeEntryId : match.awayEntryId
  const winner = homeScore > awayScore ? match.homeEntryId : match.awayEntryId
  if (winner === previousWinner) return

  if (match.nextMatchId == null) {
    const later = await trx.from('matches').where('tournament_id', match.tournamentId)
      .where('round_number', '>', match.roundNumber).first()
    if (later) throw new BracketProgressionError('Le bracket doit être relié avant de changer le vainqueur.')
    return
  }
  const slot = match.nextMatchSlot
  if (slot !== 'home' && slot !== 'away') throw new BracketProgressionError('Destination non configurée.')
  const next = await trx.from('matches').where('id', match.nextMatchId).forUpdate().first() as MatchRow | undefined
  if (!next || next.tournament_id !== match.tournamentId || next.round_number <= match.roundNumber) {
    throw new BracketProgressionError('Liaison bracket invalide.')
  }
  if (next.status !== 'scheduled' || next.home_score != null || next.away_score != null) {
    throw new BracketProgressionError('Impossible de changer le vainqueur : le match suivant a déjà commencé ou est terminé.')
  }
  const col = slot === 'home' ? 'home_entry_id' : 'away_entry_id'
  const other = slot === 'home' ? 'away_entry_id' : 'home_entry_id'
  if (next[col] !== previousWinner || next[other] === winner) {
    throw new BracketProgressionError('Les participants du match suivant sont incohérents.')
  }
  await trx.from('matches').where('id', next.id).update({ [col]: winner })
  await trx.from('predictions').where('match_id', next.id).delete()
}
