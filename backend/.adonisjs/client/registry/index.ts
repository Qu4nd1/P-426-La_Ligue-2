/* eslint-disable prettier/prettier */
import type { AdonisEndpoint } from '@tuyau/core/types'
import type { Registry } from './schema.d.ts'
import type { ApiDefinition } from './tree.d.ts'

export type { Route, Path } from './schema.d.ts'

const placeholder: any = {}

const routes = {
  'auth.new_account.store': {
    methods: ["POST"],
    pattern: '/api/v1/auth/signup',
    tokens: [[0,"api"],[0,"v1"],[0,"auth"],[0,"signup"]],
    types: placeholder as Registry['auth.new_account.store']['types'],
  },
  'auth.access_tokens.store': {
    methods: ["POST"],
    pattern: '/api/v1/auth/login',
    tokens: [[0,"api"],[0,"v1"],[0,"auth"],[0,"login"]],
    types: placeholder as Registry['auth.access_tokens.store']['types'],
  },
  'profile.profile.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/account/profile',
    tokens: [[0,"api"],[0,"v1"],[0,"account"],[0,"profile"]],
    types: placeholder as Registry['profile.profile.show']['types'],
  },
  'profile.predictions.mine': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/account/predictions',
    tokens: [[0,"api"],[0,"v1"],[0,"account"],[0,"predictions"]],
    types: placeholder as Registry['profile.predictions.mine']['types'],
  },
  'profile.access_tokens.destroy': {
    methods: ["POST"],
    pattern: '/api/v1/account/logout',
    tokens: [[0,"api"],[0,"v1"],[0,"account"],[0,"logout"]],
    types: placeholder as Registry['profile.access_tokens.destroy']['types'],
  },
  'games.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/games',
    tokens: [[0,"api"],[0,"v1"],[0,"games"]],
    types: placeholder as Registry['games.index']['types'],
  },
  'games.store': {
    methods: ["POST"],
    pattern: '/api/v1/games',
    tokens: [[0,"api"],[0,"v1"],[0,"games"]],
    types: placeholder as Registry['games.store']['types'],
  },
  'games.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/games/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"games"],[1,"id"]],
    types: placeholder as Registry['games.show']['types'],
  },
  'games.update': {
    methods: ["PUT","PATCH"],
    pattern: '/api/v1/games/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"games"],[1,"id"]],
    types: placeholder as Registry['games.update']['types'],
  },
  'games.destroy': {
    methods: ["DELETE"],
    pattern: '/api/v1/games/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"games"],[1,"id"]],
    types: placeholder as Registry['games.destroy']['types'],
  },
  'teams.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/teams',
    tokens: [[0,"api"],[0,"v1"],[0,"teams"]],
    types: placeholder as Registry['teams.index']['types'],
  },
  'teams.store': {
    methods: ["POST"],
    pattern: '/api/v1/teams',
    tokens: [[0,"api"],[0,"v1"],[0,"teams"]],
    types: placeholder as Registry['teams.store']['types'],
  },
  'teams.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/teams/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"teams"],[1,"id"]],
    types: placeholder as Registry['teams.show']['types'],
  },
  'teams.update': {
    methods: ["PUT","PATCH"],
    pattern: '/api/v1/teams/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"teams"],[1,"id"]],
    types: placeholder as Registry['teams.update']['types'],
  },
  'teams.destroy': {
    methods: ["DELETE"],
    pattern: '/api/v1/teams/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"teams"],[1,"id"]],
    types: placeholder as Registry['teams.destroy']['types'],
  },
  'tournaments.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/tournaments',
    tokens: [[0,"api"],[0,"v1"],[0,"tournaments"]],
    types: placeholder as Registry['tournaments.index']['types'],
  },
  'tournaments.store': {
    methods: ["POST"],
    pattern: '/api/v1/tournaments',
    tokens: [[0,"api"],[0,"v1"],[0,"tournaments"]],
    types: placeholder as Registry['tournaments.store']['types'],
  },
  'tournaments.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/tournaments/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"tournaments"],[1,"id"]],
    types: placeholder as Registry['tournaments.show']['types'],
  },
  'tournaments.update': {
    methods: ["PUT","PATCH"],
    pattern: '/api/v1/tournaments/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"tournaments"],[1,"id"]],
    types: placeholder as Registry['tournaments.update']['types'],
  },
  'tournaments.destroy': {
    methods: ["DELETE"],
    pattern: '/api/v1/tournaments/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"tournaments"],[1,"id"]],
    types: placeholder as Registry['tournaments.destroy']['types'],
  },
  'tournaments.matches.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/tournaments/:tournament_id/matches',
    tokens: [[0,"api"],[0,"v1"],[0,"tournaments"],[1,"tournament_id"],[0,"matches"]],
    types: placeholder as Registry['tournaments.matches.index']['types'],
  },
  'tournaments.matches.store': {
    methods: ["POST"],
    pattern: '/api/v1/tournaments/:tournament_id/matches',
    tokens: [[0,"api"],[0,"v1"],[0,"tournaments"],[1,"tournament_id"],[0,"matches"]],
    types: placeholder as Registry['tournaments.matches.store']['types'],
  },
  'tournaments.matches.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/tournaments/:tournament_id/matches/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"tournaments"],[1,"tournament_id"],[0,"matches"],[1,"id"]],
    types: placeholder as Registry['tournaments.matches.show']['types'],
  },
  'tournaments.matches.update': {
    methods: ["PUT","PATCH"],
    pattern: '/api/v1/tournaments/:tournament_id/matches/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"tournaments"],[1,"tournament_id"],[0,"matches"],[1,"id"]],
    types: placeholder as Registry['tournaments.matches.update']['types'],
  },
  'tournaments.matches.destroy': {
    methods: ["DELETE"],
    pattern: '/api/v1/tournaments/:tournament_id/matches/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"tournaments"],[1,"tournament_id"],[0,"matches"],[1,"id"]],
    types: placeholder as Registry['tournaments.matches.destroy']['types'],
  },
  'tournaments_entries.review': {
    methods: ["PATCH"],
    pattern: '/api/v1/tournaments/:tournamentId/entries/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"tournaments"],[1,"tournamentId"],[0,"entries"],[1,"id"]],
    types: placeholder as Registry['tournaments_entries.review']['types'],
  },
  'matches.generate_bracket': {
    methods: ["POST"],
    pattern: '/api/v1/tournaments/:tournament_id/bracket',
    tokens: [[0,"api"],[0,"v1"],[0,"tournaments"],[1,"tournament_id"],[0,"bracket"]],
    types: placeholder as Registry['matches.generate_bracket']['types'],
  },
  'matches.link_bracket': {
    methods: ["POST"],
    pattern: '/api/v1/tournaments/:tournament_id/bracket/link',
    tokens: [[0,"api"],[0,"v1"],[0,"tournaments"],[1,"tournament_id"],[0,"bracket"],[0,"link"]],
    types: placeholder as Registry['matches.link_bracket']['types'],
  },
  'rankings.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/rankings',
    tokens: [[0,"api"],[0,"v1"],[0,"rankings"]],
    types: placeholder as Registry['rankings.index']['types'],
  },
  'player_match_stats.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/matches/:id/statistics',
    tokens: [[0,"api"],[0,"v1"],[0,"matches"],[1,"id"],[0,"statistics"]],
    types: placeholder as Registry['player_match_stats.show']['types'],
  },
  'player_match_stats.update': {
    methods: ["PUT"],
    pattern: '/api/v1/matches/:id/statistics',
    tokens: [[0,"api"],[0,"v1"],[0,"matches"],[1,"id"],[0,"statistics"]],
    types: placeholder as Registry['player_match_stats.update']['types'],
  },
  'matches.predictions.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/matches/:match_id/predictions',
    tokens: [[0,"api"],[0,"v1"],[0,"matches"],[1,"match_id"],[0,"predictions"]],
    types: placeholder as Registry['matches.predictions.index']['types'],
  },
  'matches.predictions.store': {
    methods: ["POST"],
    pattern: '/api/v1/matches/:match_id/predictions',
    tokens: [[0,"api"],[0,"v1"],[0,"matches"],[1,"match_id"],[0,"predictions"]],
    types: placeholder as Registry['matches.predictions.store']['types'],
  },
  'matches.predictions.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/matches/:match_id/predictions/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"matches"],[1,"match_id"],[0,"predictions"],[1,"id"]],
    types: placeholder as Registry['matches.predictions.show']['types'],
  },
  'matches.predictions.update': {
    methods: ["PUT","PATCH"],
    pattern: '/api/v1/matches/:match_id/predictions/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"matches"],[1,"match_id"],[0,"predictions"],[1,"id"]],
    types: placeholder as Registry['matches.predictions.update']['types'],
  },
  'matches.predictions.destroy': {
    methods: ["DELETE"],
    pattern: '/api/v1/matches/:match_id/predictions/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"matches"],[1,"match_id"],[0,"predictions"],[1,"id"]],
    types: placeholder as Registry['matches.predictions.destroy']['types'],
  },
  'team_members.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/teams/:teamId/members',
    tokens: [[0,"api"],[0,"v1"],[0,"teams"],[1,"teamId"],[0,"members"]],
    types: placeholder as Registry['team_members.index']['types'],
  },
  'team_members.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/teams/:teamId/members/:userId',
    tokens: [[0,"api"],[0,"v1"],[0,"teams"],[1,"teamId"],[0,"members"],[1,"userId"]],
    types: placeholder as Registry['team_members.show']['types'],
  },
  'team_members.store': {
    methods: ["POST"],
    pattern: '/api/v1/teams/:teamId/members',
    tokens: [[0,"api"],[0,"v1"],[0,"teams"],[1,"teamId"],[0,"members"]],
    types: placeholder as Registry['team_members.store']['types'],
  },
  'team_members.leave': {
    methods: ["DELETE"],
    pattern: '/api/v1/teams/:teamId/members/me',
    tokens: [[0,"api"],[0,"v1"],[0,"teams"],[1,"teamId"],[0,"members"],[0,"me"]],
    types: placeholder as Registry['team_members.leave']['types'],
  },
  'team_members.destroy': {
    methods: ["DELETE"],
    pattern: '/api/v1/teams/:teamId/members/:userId',
    tokens: [[0,"api"],[0,"v1"],[0,"teams"],[1,"teamId"],[0,"members"],[1,"userId"]],
    types: placeholder as Registry['team_members.destroy']['types'],
  },
  'tournaments_entries.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/tournaments/:tournamentId/entries',
    tokens: [[0,"api"],[0,"v1"],[0,"tournaments"],[1,"tournamentId"],[0,"entries"]],
    types: placeholder as Registry['tournaments_entries.index']['types'],
  },
  'tournaments_entries.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/tournaments/:tournamentId/entries/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"tournaments"],[1,"tournamentId"],[0,"entries"],[1,"id"]],
    types: placeholder as Registry['tournaments_entries.show']['types'],
  },
  'tournaments_entries.store': {
    methods: ["POST"],
    pattern: '/api/v1/tournaments/:tournamentId/entries/teams/:teamId',
    tokens: [[0,"api"],[0,"v1"],[0,"tournaments"],[1,"tournamentId"],[0,"entries"],[0,"teams"],[1,"teamId"]],
    types: placeholder as Registry['tournaments_entries.store']['types'],
  },
  'tournaments_entries.destroy': {
    methods: ["DELETE"],
    pattern: '/api/v1/tournaments/:tournamentId/entries/teams/:teamId',
    tokens: [[0,"api"],[0,"v1"],[0,"tournaments"],[1,"tournamentId"],[0,"entries"],[0,"teams"],[1,"teamId"]],
    types: placeholder as Registry['tournaments_entries.destroy']['types'],
  },
  'team_invitations.store': {
    methods: ["POST"],
    pattern: '/api/v1/teams/:teamId/invitations',
    tokens: [[0,"api"],[0,"v1"],[0,"teams"],[1,"teamId"],[0,"invitations"]],
    types: placeholder as Registry['team_invitations.store']['types'],
  },
  'team_invitations.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/teams/:teamId/invitations',
    tokens: [[0,"api"],[0,"v1"],[0,"teams"],[1,"teamId"],[0,"invitations"]],
    types: placeholder as Registry['team_invitations.index']['types'],
  },
  'team_invitations.destroy': {
    methods: ["DELETE"],
    pattern: '/api/v1/teams/:teamId/invitations/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"teams"],[1,"teamId"],[0,"invitations"],[1,"id"]],
    types: placeholder as Registry['team_invitations.destroy']['types'],
  },
  'team_invitations.received': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/account/invitations',
    tokens: [[0,"api"],[0,"v1"],[0,"account"],[0,"invitations"]],
    types: placeholder as Registry['team_invitations.received']['types'],
  },
  'team_invitations.accept': {
    methods: ["PATCH"],
    pattern: '/api/v1/account/invitations/:id/accept',
    tokens: [[0,"api"],[0,"v1"],[0,"account"],[0,"invitations"],[1,"id"],[0,"accept"]],
    types: placeholder as Registry['team_invitations.accept']['types'],
  },
  'team_invitations.decline': {
    methods: ["PATCH"],
    pattern: '/api/v1/account/invitations/:id/decline',
    tokens: [[0,"api"],[0,"v1"],[0,"account"],[0,"invitations"],[1,"id"],[0,"decline"]],
    types: placeholder as Registry['team_invitations.decline']['types'],
  },
} as const satisfies Record<string, AdonisEndpoint>

export { routes }

export const registry = {
  routes,
  $tree: {} as ApiDefinition,
}

declare module '@tuyau/core/types' {
  export interface UserRegistry {
    routes: typeof routes
    $tree: ApiDefinition
  }
}
