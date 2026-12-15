/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import { middleware } from '#start/kernel'
import router from '@adonisjs/core/services/router'
import { controllers } from '#generated/controllers'

const RankingsController = () => import('#controllers/rankings_controller')
const PlayerMatchStatsController = () => import('#controllers/player_match_stats_controller')

router.get('/', () => {
  return { hello: 'world' }
})

router
  .group(() => {
    // AUTHENTIFICATION
    router
      .group(() => {
        router.post('signup', [controllers.NewAccount, 'store'])
        router.post('login', [controllers.AccessTokens, 'store'])
      })
      .prefix('auth')
      .as('auth')

    // COMPTE UTILISATEUR
    router
      .group(() => {
        router.get('profile', [controllers.Profile, 'show'])
        // Tous mes pronostics + mon total de points
        router.get('predictions', [controllers.Predictions, 'mine'])
        router.post('logout', [controllers.AccessTokens, 'destroy'])
      })
      .prefix('account')
      .as('profile')
      .use(middleware.auth())

    // JEUX
    router
      .resource('games', controllers.Games)
      .apiOnly()
      .use(
        ['store', 'update', 'destroy'],
        [middleware.auth({ guards: ['api'] }), middleware.admin()]
      )

    // ÉQUIPES
    router
      .resource('teams', controllers.Teams)
      .apiOnly()
      .use(['store', 'update', 'destroy'], middleware.auth({ guards: ['api'] }))

    // TOURNOIS
    router
      .resource('tournaments', controllers.Tournaments)
      .apiOnly()
      .use(['store', 'update', 'destroy'], [middleware.auth({ guards: ['api'] }), middleware.admin()])

    // MATCHS
    router
      .resource('tournaments.matches', controllers.Matches)
      .apiOnly()
      .use(['store', 'update', 'destroy'], [middleware.auth({ guards: ['api'] }), middleware.admin()])

    router.group(() => {
      router.patch('tournaments/:tournamentId/entries/:id', [controllers.TournamentsEntries, 'review'])
      router.post('tournaments/:tournament_id/bracket', [controllers.Matches, 'generateBracket'])
      router.post('tournaments/:tournament_id/bracket/link', [controllers.Matches, 'linkBracket'])
    }).use([middleware.auth({ guards: ['api'] }), middleware.admin()])

    // CLASSEMENTS ET STATISTIQUES
    router.get('rankings', [RankingsController, 'index'])
    router.group(() => {
      router.get('matches/:id/statistics', [PlayerMatchStatsController, 'show'])
      router.put('matches/:id/statistics', [PlayerMatchStatsController, 'update'])
    }).use([middleware.auth({ guards: ['api'] }), middleware.admin()])

    // PRONOSTICS
    router
      .resource('matches.predictions', controllers.Predictions)
      .apiOnly()
      .use(['index', 'show', 'store', 'update', 'destroy'], middleware.auth({ guards: ['api'] }))

    // MEMBRES DES ÉQUIPES
    router
      .group(() => {
        router.get('/', [controllers.TeamMembers, 'index'])
        router.get('/:userId', [controllers.TeamMembers, 'show'])

        router
          .post('/', [controllers.TeamMembers, 'store'])
          .use(middleware.auth({ guards: ['api'] }))

        router
          .delete('/me', [controllers.TeamMembers, 'leave'])
          .use(middleware.auth({ guards: ['api'] }))

        router
          .delete('/:userId', [controllers.TeamMembers, 'destroy'])
          .use(middleware.auth({ guards: ['api'] }))
      })
      .prefix('teams/:teamId/members')

    // INSCRIPTIONS AUX TOURNOIS
    router
      .group(() => {
        router.get('/', [controllers.TournamentsEntries, 'index'])
        router.get('/:id', [controllers.TournamentsEntries, 'show'])

        router
          .post('/teams/:teamId', [controllers.TournamentsEntries, 'store'])
          .use(middleware.auth({ guards: ['api'] }))

        router
          .delete('/teams/:teamId', [controllers.TournamentsEntries, 'destroy'])
          .use(middleware.auth({ guards: ['api'] }))
      })
      .prefix('tournaments/:tournamentId/entries')
  })
  .prefix('/api/v1')

// Invitations envoyées par le capitaine
const TeamInvitationsController = () => import('#controllers/team_invitations_controller')
router
  .group(() => {
    router.post('/teams/:teamId/invitations', [TeamInvitationsController, 'store'])

    router.get('/teams/:teamId/invitations', [TeamInvitationsController, 'index'])

    router.delete('/teams/:teamId/invitations/:id', [TeamInvitationsController, 'destroy'])

    // Invitations reçues par l'utilisateur connecté
    router.get('/account/invitations', [TeamInvitationsController, 'received'])

    router.patch('/account/invitations/:id/accept', [TeamInvitationsController, 'accept'])

    router.patch('/account/invitations/:id/decline', [TeamInvitationsController, 'decline'])
  })
  .use(middleware.auth({ guards: ['api'] }))
  .prefix('/api/v1')
