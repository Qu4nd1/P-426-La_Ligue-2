import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'auth.new_account.store': { paramsTuple?: []; params?: {} }
    'auth.access_tokens.store': { paramsTuple?: []; params?: {} }
    'profile.profile.show': { paramsTuple?: []; params?: {} }
    'profile.predictions.mine': { paramsTuple?: []; params?: {} }
    'profile.access_tokens.destroy': { paramsTuple?: []; params?: {} }
    'games.index': { paramsTuple?: []; params?: {} }
    'games.store': { paramsTuple?: []; params?: {} }
    'games.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'games.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'games.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'teams.index': { paramsTuple?: []; params?: {} }
    'teams.store': { paramsTuple?: []; params?: {} }
    'teams.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'teams.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'teams.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tournaments.index': { paramsTuple?: []; params?: {} }
    'tournaments.store': { paramsTuple?: []; params?: {} }
    'tournaments.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tournaments.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tournaments.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tournaments.matches.index': { paramsTuple: [ParamValue]; params: {'tournament_id': ParamValue} }
    'tournaments.matches.store': { paramsTuple: [ParamValue]; params: {'tournament_id': ParamValue} }
    'tournaments.matches.show': { paramsTuple: [ParamValue,ParamValue]; params: {'tournament_id': ParamValue,'id': ParamValue} }
    'tournaments.matches.update': { paramsTuple: [ParamValue,ParamValue]; params: {'tournament_id': ParamValue,'id': ParamValue} }
    'tournaments.matches.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'tournament_id': ParamValue,'id': ParamValue} }
    'tournaments_entries.review': { paramsTuple: [ParamValue,ParamValue]; params: {'tournamentId': ParamValue,'id': ParamValue} }
    'matches.generate_bracket': { paramsTuple: [ParamValue]; params: {'tournament_id': ParamValue} }
    'matches.link_bracket': { paramsTuple: [ParamValue]; params: {'tournament_id': ParamValue} }
    'rankings.index': { paramsTuple?: []; params?: {} }
    'player_match_stats.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'player_match_stats.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'matches.predictions.index': { paramsTuple: [ParamValue]; params: {'match_id': ParamValue} }
    'matches.predictions.store': { paramsTuple: [ParamValue]; params: {'match_id': ParamValue} }
    'matches.predictions.show': { paramsTuple: [ParamValue,ParamValue]; params: {'match_id': ParamValue,'id': ParamValue} }
    'matches.predictions.update': { paramsTuple: [ParamValue,ParamValue]; params: {'match_id': ParamValue,'id': ParamValue} }
    'matches.predictions.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'match_id': ParamValue,'id': ParamValue} }
    'team_members.index': { paramsTuple: [ParamValue]; params: {'teamId': ParamValue} }
    'team_members.show': { paramsTuple: [ParamValue,ParamValue]; params: {'teamId': ParamValue,'userId': ParamValue} }
    'team_members.store': { paramsTuple: [ParamValue]; params: {'teamId': ParamValue} }
    'team_members.leave': { paramsTuple: [ParamValue]; params: {'teamId': ParamValue} }
    'team_members.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'teamId': ParamValue,'userId': ParamValue} }
    'tournaments_entries.index': { paramsTuple: [ParamValue]; params: {'tournamentId': ParamValue} }
    'tournaments_entries.show': { paramsTuple: [ParamValue,ParamValue]; params: {'tournamentId': ParamValue,'id': ParamValue} }
    'tournaments_entries.store': { paramsTuple: [ParamValue,ParamValue]; params: {'tournamentId': ParamValue,'teamId': ParamValue} }
    'tournaments_entries.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'tournamentId': ParamValue,'teamId': ParamValue} }
    'team_invitations.store': { paramsTuple: [ParamValue]; params: {'teamId': ParamValue} }
    'team_invitations.index': { paramsTuple: [ParamValue]; params: {'teamId': ParamValue} }
    'team_invitations.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'teamId': ParamValue,'id': ParamValue} }
    'team_invitations.received': { paramsTuple?: []; params?: {} }
    'team_invitations.accept': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'team_invitations.decline': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  GET: {
    'profile.profile.show': { paramsTuple?: []; params?: {} }
    'profile.predictions.mine': { paramsTuple?: []; params?: {} }
    'games.index': { paramsTuple?: []; params?: {} }
    'games.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'teams.index': { paramsTuple?: []; params?: {} }
    'teams.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tournaments.index': { paramsTuple?: []; params?: {} }
    'tournaments.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tournaments.matches.index': { paramsTuple: [ParamValue]; params: {'tournament_id': ParamValue} }
    'tournaments.matches.show': { paramsTuple: [ParamValue,ParamValue]; params: {'tournament_id': ParamValue,'id': ParamValue} }
    'rankings.index': { paramsTuple?: []; params?: {} }
    'player_match_stats.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'matches.predictions.index': { paramsTuple: [ParamValue]; params: {'match_id': ParamValue} }
    'matches.predictions.show': { paramsTuple: [ParamValue,ParamValue]; params: {'match_id': ParamValue,'id': ParamValue} }
    'team_members.index': { paramsTuple: [ParamValue]; params: {'teamId': ParamValue} }
    'team_members.show': { paramsTuple: [ParamValue,ParamValue]; params: {'teamId': ParamValue,'userId': ParamValue} }
    'tournaments_entries.index': { paramsTuple: [ParamValue]; params: {'tournamentId': ParamValue} }
    'tournaments_entries.show': { paramsTuple: [ParamValue,ParamValue]; params: {'tournamentId': ParamValue,'id': ParamValue} }
    'team_invitations.index': { paramsTuple: [ParamValue]; params: {'teamId': ParamValue} }
    'team_invitations.received': { paramsTuple?: []; params?: {} }
  }
  HEAD: {
    'profile.profile.show': { paramsTuple?: []; params?: {} }
    'profile.predictions.mine': { paramsTuple?: []; params?: {} }
    'games.index': { paramsTuple?: []; params?: {} }
    'games.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'teams.index': { paramsTuple?: []; params?: {} }
    'teams.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tournaments.index': { paramsTuple?: []; params?: {} }
    'tournaments.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tournaments.matches.index': { paramsTuple: [ParamValue]; params: {'tournament_id': ParamValue} }
    'tournaments.matches.show': { paramsTuple: [ParamValue,ParamValue]; params: {'tournament_id': ParamValue,'id': ParamValue} }
    'rankings.index': { paramsTuple?: []; params?: {} }
    'player_match_stats.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'matches.predictions.index': { paramsTuple: [ParamValue]; params: {'match_id': ParamValue} }
    'matches.predictions.show': { paramsTuple: [ParamValue,ParamValue]; params: {'match_id': ParamValue,'id': ParamValue} }
    'team_members.index': { paramsTuple: [ParamValue]; params: {'teamId': ParamValue} }
    'team_members.show': { paramsTuple: [ParamValue,ParamValue]; params: {'teamId': ParamValue,'userId': ParamValue} }
    'tournaments_entries.index': { paramsTuple: [ParamValue]; params: {'tournamentId': ParamValue} }
    'tournaments_entries.show': { paramsTuple: [ParamValue,ParamValue]; params: {'tournamentId': ParamValue,'id': ParamValue} }
    'team_invitations.index': { paramsTuple: [ParamValue]; params: {'teamId': ParamValue} }
    'team_invitations.received': { paramsTuple?: []; params?: {} }
  }
  POST: {
    'auth.new_account.store': { paramsTuple?: []; params?: {} }
    'auth.access_tokens.store': { paramsTuple?: []; params?: {} }
    'profile.access_tokens.destroy': { paramsTuple?: []; params?: {} }
    'games.store': { paramsTuple?: []; params?: {} }
    'teams.store': { paramsTuple?: []; params?: {} }
    'tournaments.store': { paramsTuple?: []; params?: {} }
    'tournaments.matches.store': { paramsTuple: [ParamValue]; params: {'tournament_id': ParamValue} }
    'matches.generate_bracket': { paramsTuple: [ParamValue]; params: {'tournament_id': ParamValue} }
    'matches.link_bracket': { paramsTuple: [ParamValue]; params: {'tournament_id': ParamValue} }
    'matches.predictions.store': { paramsTuple: [ParamValue]; params: {'match_id': ParamValue} }
    'team_members.store': { paramsTuple: [ParamValue]; params: {'teamId': ParamValue} }
    'tournaments_entries.store': { paramsTuple: [ParamValue,ParamValue]; params: {'tournamentId': ParamValue,'teamId': ParamValue} }
    'team_invitations.store': { paramsTuple: [ParamValue]; params: {'teamId': ParamValue} }
  }
  PUT: {
    'games.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'teams.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tournaments.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tournaments.matches.update': { paramsTuple: [ParamValue,ParamValue]; params: {'tournament_id': ParamValue,'id': ParamValue} }
    'player_match_stats.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'matches.predictions.update': { paramsTuple: [ParamValue,ParamValue]; params: {'match_id': ParamValue,'id': ParamValue} }
  }
  PATCH: {
    'games.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'teams.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tournaments.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tournaments.matches.update': { paramsTuple: [ParamValue,ParamValue]; params: {'tournament_id': ParamValue,'id': ParamValue} }
    'tournaments_entries.review': { paramsTuple: [ParamValue,ParamValue]; params: {'tournamentId': ParamValue,'id': ParamValue} }
    'matches.predictions.update': { paramsTuple: [ParamValue,ParamValue]; params: {'match_id': ParamValue,'id': ParamValue} }
    'team_invitations.accept': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'team_invitations.decline': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  DELETE: {
    'games.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'teams.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tournaments.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tournaments.matches.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'tournament_id': ParamValue,'id': ParamValue} }
    'matches.predictions.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'match_id': ParamValue,'id': ParamValue} }
    'team_members.leave': { paramsTuple: [ParamValue]; params: {'teamId': ParamValue} }
    'team_members.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'teamId': ParamValue,'userId': ParamValue} }
    'tournaments_entries.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'tournamentId': ParamValue,'teamId': ParamValue} }
    'team_invitations.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'teamId': ParamValue,'id': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}