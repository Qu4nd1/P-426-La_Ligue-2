import { createRouter, createWebHistory } from 'vue-router'
import GamesView from '@/views/GamesView.vue'
import GameDetailView from '@/views/GameDetailView.vue'
import TeamsView from '@/views/TeamsView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
    },
    {
      path: '/tournaments',
      name: 'tournaments',
      component: () => import('@/views/TournamentsView.vue'),
    },
    {
      path: '/tournaments/:id',
      name: 'tournament-detail',
      component: () => import('@/views/TournamentDetailView.vue'),
    },
    {
      path: '/games',
      name: 'games',
      component: GamesView,
    },
    {
      path: '/games/:id',
      name: 'game-detail',
      component: GameDetailView,
    },
    {
      path: '/teams',
      name: 'teams',
      component: TeamsView,
    },
    // {
    //   path: '/teams',
    //   name: 'teams',
    //   component: () => import('@/views/TeamsView.vue'),
    // },
    // {
    //   path: '/predictions',
    //   name: 'predictions',
    //   component: () => import('@/views/PredictionsView.vue'),
    // },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('@/views/RegisterView.vue'),
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('@/views/ProfileView.vue'),
    },
  ],
})

export default router
