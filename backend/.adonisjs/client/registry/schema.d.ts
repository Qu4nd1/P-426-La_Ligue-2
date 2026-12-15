/* eslint-disable prettier/prettier */
/// <reference path="../manifest.d.ts" />

import type { ExtractBody, ExtractErrorResponse, ExtractQuery, ExtractQueryForGet, ExtractRawResponse, ExtractResponse, Method, PathWithRegistry, PatternsByMethod, RouteWithRegistry } from '@tuyau/core/types'
import type { InferInput, SimpleError } from '@vinejs/vine/types'
import type { routes } from './index.ts'

export type ParamValue = string | number | bigint | boolean

export interface Registry {
  'auth.new_account.store': {
    methods: ["POST"]
    pattern: '/api/v1/auth/signup'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/user').signupValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/user').signupValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/new_account_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/new_account_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/new_account_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'auth.access_tokens.store': {
    methods: ["POST"]
    pattern: '/api/v1/auth/login'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/user').loginValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/user').loginValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/access_tokens_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/access_tokens_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/access_tokens_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'profile.profile.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/account/profile'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['show']>>>
    }
  }
  'profile.predictions.mine': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/account/predictions'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/predictions_controller').default['mine']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/predictions_controller').default['mine']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/predictions_controller').default['mine']>>>
    }
  }
  'profile.access_tokens.destroy': {
    methods: ["POST"]
    pattern: '/api/v1/account/logout'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/access_tokens_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/access_tokens_controller').default['destroy']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/access_tokens_controller').default['destroy']>>>
    }
  }
  'games.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/games'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/games_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/games_controller').default['index']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/games_controller').default['index']>>>
    }
  }
  'games.store': {
    methods: ["POST"]
    pattern: '/api/v1/games'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/game').gameValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/game').gameValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/games_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/games_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/games_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'games.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/games/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/games_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/games_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/games_controller').default['show']>>>
    }
  }
  'games.update': {
    methods: ["PUT","PATCH"]
    pattern: '/api/v1/games/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/update_game').updateGameValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/update_game').updateGameValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/games_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/games_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/games_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'games.destroy': {
    methods: ["DELETE"]
    pattern: '/api/v1/games/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/games_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/games_controller').default['destroy']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/games_controller').default['destroy']>>>
    }
  }
  'teams.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/teams'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/teams_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/teams_controller').default['index']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/teams_controller').default['index']>>>
    }
  }
  'teams.store': {
    methods: ["POST"]
    pattern: '/api/v1/teams'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/team').teamValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/team').teamValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/teams_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/teams_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/teams_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'teams.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/teams/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/teams_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/teams_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/teams_controller').default['show']>>>
    }
  }
  'teams.update': {
    methods: ["PUT","PATCH"]
    pattern: '/api/v1/teams/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/update_game').updateGameValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/update_game').updateGameValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/teams_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/teams_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/teams_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'teams.destroy': {
    methods: ["DELETE"]
    pattern: '/api/v1/teams/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/teams_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/teams_controller').default['destroy']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/teams_controller').default['destroy']>>>
    }
  }
  'tournaments.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/tournaments'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/tournaments_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/tournaments_controller').default['index']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/tournaments_controller').default['index']>>>
    }
  }
  'tournaments.store': {
    methods: ["POST"]
    pattern: '/api/v1/tournaments'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/tournament').tournamentValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/tournament').tournamentValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/tournaments_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/tournaments_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/tournaments_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'tournaments.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/tournaments/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/tournaments_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/tournaments_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/tournaments_controller').default['show']>>>
    }
  }
  'tournaments.update': {
    methods: ["PUT","PATCH"]
    pattern: '/api/v1/tournaments/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/update_tournament').updateTournamentValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/update_tournament').updateTournamentValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/tournaments_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/tournaments_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/tournaments_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'tournaments.destroy': {
    methods: ["DELETE"]
    pattern: '/api/v1/tournaments/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/tournaments_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/tournaments_controller').default['destroy']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/tournaments_controller').default['destroy']>>>
    }
  }
  'tournaments.matches.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/tournaments/:tournament_id/matches'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { tournament_id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/matches_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/matches_controller').default['index']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/matches_controller').default['index']>>>
    }
  }
  'tournaments.matches.store': {
    methods: ["POST"]
    pattern: '/api/v1/tournaments/:tournament_id/matches'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/match').matchValidator)>>
      paramsTuple: [ParamValue]
      params: { tournament_id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/match').matchValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/matches_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/matches_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/matches_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'tournaments.matches.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/tournaments/:tournament_id/matches/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { tournament_id: ParamValue; id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/matches_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/matches_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/matches_controller').default['show']>>>
    }
  }
  'tournaments.matches.update': {
    methods: ["PUT","PATCH"]
    pattern: '/api/v1/tournaments/:tournament_id/matches/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/match').updateMatchValidator)>>
      paramsTuple: [ParamValue, ParamValue]
      params: { tournament_id: ParamValue; id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/match').updateMatchValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/matches_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/matches_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/matches_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'tournaments.matches.destroy': {
    methods: ["DELETE"]
    pattern: '/api/v1/tournaments/:tournament_id/matches/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { tournament_id: ParamValue; id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/matches_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/matches_controller').default['destroy']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/matches_controller').default['destroy']>>>
    }
  }
  'tournaments_entries.review': {
    methods: ["PATCH"]
    pattern: '/api/v1/tournaments/:tournamentId/entries/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { tournamentId: ParamValue; id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/tournaments_entries_controller').default['review']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/tournaments_entries_controller').default['review']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/tournaments_entries_controller').default['review']>>>
    }
  }
  'matches.generate_bracket': {
    methods: ["POST"]
    pattern: '/api/v1/tournaments/:tournament_id/bracket'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { tournament_id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/matches_controller').default['generateBracket']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/matches_controller').default['generateBracket']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/matches_controller').default['generateBracket']>>>
    }
  }
  'matches.link_bracket': {
    methods: ["POST"]
    pattern: '/api/v1/tournaments/:tournament_id/bracket/link'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { tournament_id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/matches_controller').default['linkBracket']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/matches_controller').default['linkBracket']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/matches_controller').default['linkBracket']>>>
    }
  }
  'rankings.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/rankings'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/rankings_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/rankings_controller').default['index']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/rankings_controller').default['index']>>>
    }
  }
  'player_match_stats.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/matches/:id/statistics'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/player_match_stats_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/player_match_stats_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/player_match_stats_controller').default['show']>>>
    }
  }
  'player_match_stats.update': {
    methods: ["PUT"]
    pattern: '/api/v1/matches/:id/statistics'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/player_match_stat').playerMatchStatsValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/player_match_stat').playerMatchStatsValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/player_match_stats_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/player_match_stats_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/player_match_stats_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'matches.predictions.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/matches/:match_id/predictions'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { match_id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/predictions_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/predictions_controller').default['index']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/predictions_controller').default['index']>>>
    }
  }
  'matches.predictions.store': {
    methods: ["POST"]
    pattern: '/api/v1/matches/:match_id/predictions'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/prediction').predictionValidator)>>
      paramsTuple: [ParamValue]
      params: { match_id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/prediction').predictionValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/predictions_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/predictions_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/predictions_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'matches.predictions.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/matches/:match_id/predictions/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { match_id: ParamValue; id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/predictions_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/predictions_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/predictions_controller').default['show']>>>
    }
  }
  'matches.predictions.update': {
    methods: ["PUT","PATCH"]
    pattern: '/api/v1/matches/:match_id/predictions/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/prediction').updatePredictionValidator)>>
      paramsTuple: [ParamValue, ParamValue]
      params: { match_id: ParamValue; id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/prediction').updatePredictionValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/predictions_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/predictions_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/predictions_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'matches.predictions.destroy': {
    methods: ["DELETE"]
    pattern: '/api/v1/matches/:match_id/predictions/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { match_id: ParamValue; id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/predictions_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/predictions_controller').default['destroy']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/predictions_controller').default['destroy']>>>
    }
  }
  'team_members.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/teams/:teamId/members'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { teamId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/team_members_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/team_members_controller').default['index']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/team_members_controller').default['index']>>>
    }
  }
  'team_members.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/teams/:teamId/members/:userId'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { teamId: ParamValue; userId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/team_members_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/team_members_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/team_members_controller').default['show']>>>
    }
  }
  'team_members.store': {
    methods: ["POST"]
    pattern: '/api/v1/teams/:teamId/members'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { teamId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/team_members_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/team_members_controller').default['store']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/team_members_controller').default['store']>>>
    }
  }
  'team_members.leave': {
    methods: ["DELETE"]
    pattern: '/api/v1/teams/:teamId/members/me'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { teamId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/team_members_controller').default['leave']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/team_members_controller').default['leave']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/team_members_controller').default['leave']>>>
    }
  }
  'team_members.destroy': {
    methods: ["DELETE"]
    pattern: '/api/v1/teams/:teamId/members/:userId'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { teamId: ParamValue; userId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/team_members_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/team_members_controller').default['destroy']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/team_members_controller').default['destroy']>>>
    }
  }
  'tournaments_entries.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/tournaments/:tournamentId/entries'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { tournamentId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/tournaments_entries_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/tournaments_entries_controller').default['index']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/tournaments_entries_controller').default['index']>>>
    }
  }
  'tournaments_entries.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/tournaments/:tournamentId/entries/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { tournamentId: ParamValue; id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/tournaments_entries_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/tournaments_entries_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/tournaments_entries_controller').default['show']>>>
    }
  }
  'tournaments_entries.store': {
    methods: ["POST"]
    pattern: '/api/v1/tournaments/:tournamentId/entries/teams/:teamId'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { tournamentId: ParamValue; teamId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/tournaments_entries_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/tournaments_entries_controller').default['store']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/tournaments_entries_controller').default['store']>>>
    }
  }
  'tournaments_entries.destroy': {
    methods: ["DELETE"]
    pattern: '/api/v1/tournaments/:tournamentId/entries/teams/:teamId'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { tournamentId: ParamValue; teamId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/tournaments_entries_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/tournaments_entries_controller').default['destroy']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/tournaments_entries_controller').default['destroy']>>>
    }
  }
  'team_invitations.store': {
    methods: ["POST"]
    pattern: '/api/v1/teams/:teamId/invitations'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/team_invitation').createTeamInvitationValidator)>>
      paramsTuple: [ParamValue]
      params: { teamId: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/team_invitation').createTeamInvitationValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/team_invitations_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/team_invitations_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/team_invitations_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'team_invitations.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/teams/:teamId/invitations'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { teamId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/team_invitations_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/team_invitations_controller').default['index']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/team_invitations_controller').default['index']>>>
    }
  }
  'team_invitations.destroy': {
    methods: ["DELETE"]
    pattern: '/api/v1/teams/:teamId/invitations/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { teamId: ParamValue; id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/team_invitations_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/team_invitations_controller').default['destroy']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/team_invitations_controller').default['destroy']>>>
    }
  }
  'team_invitations.received': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/account/invitations'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/team_invitations_controller').default['received']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/team_invitations_controller').default['received']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/team_invitations_controller').default['received']>>>
    }
  }
  'team_invitations.accept': {
    methods: ["PATCH"]
    pattern: '/api/v1/account/invitations/:id/accept'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/team_invitations_controller').default['accept']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/team_invitations_controller').default['accept']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/team_invitations_controller').default['accept']>>>
    }
  }
  'team_invitations.decline': {
    methods: ["PATCH"]
    pattern: '/api/v1/account/invitations/:id/decline'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/team_invitations_controller').default['decline']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/team_invitations_controller').default['decline']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/team_invitations_controller').default['decline']>>>
    }
  }
}

export namespace Route {
  export type Request<Name extends keyof typeof routes> = RouteWithRegistry.Request<typeof routes, Name>
  export type Response<Name extends keyof typeof routes> = RouteWithRegistry.Response<typeof routes, Name>
  export type Params<Name extends keyof typeof routes> = RouteWithRegistry.Params<typeof routes, Name>
  export type Body<Name extends keyof typeof routes> = RouteWithRegistry.Body<typeof routes, Name>
  export type Query<Name extends keyof typeof routes> = RouteWithRegistry.Query<typeof routes, Name>
  export type Error<Name extends keyof typeof routes> = RouteWithRegistry.Error<typeof routes, Name>
}

export namespace Path {
  export type Request<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Request<typeof routes, M, P>
  export type Response<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Response<typeof routes, M, P>
  export type Params<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Params<typeof routes, M, P>
  export type Body<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Body<typeof routes, M, P>
  export type Query<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Query<typeof routes, M, P>
  export type Error<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Error<typeof routes, M, P>
}
