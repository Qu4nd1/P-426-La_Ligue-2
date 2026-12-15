/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  auth: {
    newAccount: {
      store: typeof routes['auth.new_account.store']
    }
    accessTokens: {
      store: typeof routes['auth.access_tokens.store']
    }
  }
  profile: {
    profile: {
      show: typeof routes['profile.profile.show']
    }
    predictions: {
      mine: typeof routes['profile.predictions.mine']
    }
    accessTokens: {
      destroy: typeof routes['profile.access_tokens.destroy']
    }
  }
  games: {
    index: typeof routes['games.index']
    store: typeof routes['games.store']
    show: typeof routes['games.show']
    update: typeof routes['games.update']
    destroy: typeof routes['games.destroy']
  }
  teams: {
    index: typeof routes['teams.index']
    store: typeof routes['teams.store']
    show: typeof routes['teams.show']
    update: typeof routes['teams.update']
    destroy: typeof routes['teams.destroy']
  }
  tournaments: {
    index: typeof routes['tournaments.index']
    store: typeof routes['tournaments.store']
    show: typeof routes['tournaments.show']
    update: typeof routes['tournaments.update']
    destroy: typeof routes['tournaments.destroy']
    matches: {
      index: typeof routes['tournaments.matches.index']
      store: typeof routes['tournaments.matches.store']
      show: typeof routes['tournaments.matches.show']
      update: typeof routes['tournaments.matches.update']
      destroy: typeof routes['tournaments.matches.destroy']
    }
  }
  tournamentsEntries: {
    review: typeof routes['tournaments_entries.review']
    index: typeof routes['tournaments_entries.index']
    show: typeof routes['tournaments_entries.show']
    store: typeof routes['tournaments_entries.store']
    destroy: typeof routes['tournaments_entries.destroy']
  }
  matches: {
    generateBracket: typeof routes['matches.generate_bracket']
    linkBracket: typeof routes['matches.link_bracket']
    predictions: {
      index: typeof routes['matches.predictions.index']
      store: typeof routes['matches.predictions.store']
      show: typeof routes['matches.predictions.show']
      update: typeof routes['matches.predictions.update']
      destroy: typeof routes['matches.predictions.destroy']
    }
  }
  rankings: {
    index: typeof routes['rankings.index']
  }
  playerMatchStats: {
    show: typeof routes['player_match_stats.show']
    update: typeof routes['player_match_stats.update']
  }
  teamMembers: {
    index: typeof routes['team_members.index']
    show: typeof routes['team_members.show']
    store: typeof routes['team_members.store']
    leave: typeof routes['team_members.leave']
    destroy: typeof routes['team_members.destroy']
  }
  teamInvitations: {
    store: typeof routes['team_invitations.store']
    index: typeof routes['team_invitations.index']
    destroy: typeof routes['team_invitations.destroy']
    received: typeof routes['team_invitations.received']
    accept: typeof routes['team_invitations.accept']
    decline: typeof routes['team_invitations.decline']
  }
}
