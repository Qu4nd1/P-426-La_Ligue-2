<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import {
  getGame,
  listTeams,
  listTournamentEntries,
  registerTeam,
  type Game,
  type Team,
  type Tournament,
  type TournamentEntry,
} from '@/services/games'

const route = useRoute()
const auth = useAuthStore()
const game = ref<Game | null>(null)
const loading = ref(true)
const error = ref('')
const captainTeams = ref<Team[]>([])
const entriesByTournament = ref<Record<number, TournamentEntry[]>>({})
const selectedTeams = ref<Record<number, number>>({})
const registering = ref<Record<number, boolean>>({})
const registrationErrors = ref<Record<number, string>>({})
const registrationSuccess = ref<Record<number, string>>({})

const currentUserId = computed(() => Number(auth.user?.id))
const isLoggedIn = computed(() => Number.isFinite(currentUserId.value) && currentUserId.value > 0)
const tournaments = computed(() => (game.value?.tournaments ?? []).filter(t => Number(t.gameId) === Number(game.value?.id)))

function isRegistered(tournamentId: number, teamId: number) {
  return (entriesByTournament.value[tournamentId] ?? []).some(e => Number(e.teamId) === teamId)
}

function availableTeams(tournamentId: number) {
  return captainTeams.value.filter(team => !isRegistered(tournamentId, team.id))
}

function myEntries(tournamentId: number) {
  return (entriesByTournament.value[tournamentId] ?? []).filter(e => captainTeams.value.some(t => t.id === e.teamId))
}

function statusLabel(status?: string | null) {
  if (status === 'completed') return 'Terminé'
  if (status === 'ongoing' || status === 'in_progress') return 'En cours'
  if (status === 'cancelled') return 'Annulé'
  return 'À venir'
}

function canRegister(t: Tournament) {
  // The API must independently enforce registration deadlines, capacity and eligibility.
  return t.status === 'open' && (!t.registrationDeadline || new Date(t.registrationDeadline).getTime() >= Date.now())
}

async function loadGame(id: number) {
  loading.value = true
  error.value = ''
  game.value = null
  entriesByTournament.value = {}
  captainTeams.value = []
  try {
    game.value = await getGame(id)
    if (isLoggedIn.value) {
      const teams = await listTeams()
      captainTeams.value = teams.filter(team => Number(team.captainId) === currentUserId.value)
    }
    const entries = await Promise.all(
      (game.value.tournaments ?? []).map(async tournament => {
        const result = await listTournamentEntries(tournament.id)
        return [tournament.id, result] as const
      })
    )
    entriesByTournament.value = Object.fromEntries(entries)
  } catch {
    error.value = 'Impossible de charger le jeu ou ses tournois.'
  } finally {
    loading.value = false
  }
}

async function submitRegistration(tournament: Tournament) {
  const teamId = Number(selectedTeams.value[tournament.id])
  registrationErrors.value[tournament.id] = ''
  registrationSuccess.value[tournament.id] = ''
  if (!captainTeams.value.some(team => team.id === teamId)) {
    registrationErrors.value[tournament.id] = 'Sélectionne une équipe dont tu es capitaine.'
    return
  }
  if (isRegistered(tournament.id, teamId)) {
    registrationErrors.value[tournament.id] = 'Cette équipe est déjà inscrite.'
    return
  }
  registering.value[tournament.id] = true
  try {
    await registerTeam(tournament.id, teamId)
    entriesByTournament.value[tournament.id] = await listTournamentEntries(tournament.id)
    registrationSuccess.value[tournament.id] = 'Inscription envoyée. En attente de validation par un administrateur.'
    delete selectedTeams.value[tournament.id]
  } catch (err: unknown) {
    const apiMessage = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
    registrationErrors.value[tournament.id] = apiMessage ?? (err instanceof Error ? err.message : "L'inscription a échoué. Vérifie les conditions du tournoi.")
  } finally {
    registering.value[tournament.id] = false
  }
}

watch(() => [route.params.id, currentUserId.value] as const, ([id]) => {
  const gameId = Number(id)
  if (Number.isInteger(gameId) && gameId > 0) void loadGame(gameId)
  else {
    game.value = null
    error.value = 'Identifiant de jeu invalide.'
    loading.value = false
  }
}, { immediate: true })
</script>

<template>
  <main class="mx-auto max-w-7xl px-5 py-10 text-white sm:px-8">
    <RouterLink to="/games" class="mb-7 inline-flex items-center gap-2 text-sm text-[#A7A7BA] hover:text-[#9683EC]">
      ← Tous les jeux
    </RouterLink>

    <p v-if="loading" class="text-[#A7A7BA]">Chargement…</p>
    <p v-else-if="error" role="alert" class="text-red-300">{{ error }}</p>

    <template v-else-if="game">
      <section class="relative mb-12 overflow-hidden rounded-3xl border border-[#2A2A38] bg-[#171722]">
        <img v-if="game.imageUrl" :src="game.imageUrl" :alt="game.name" class="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div class="absolute inset-0 bg-gradient-to-r from-[#171722] via-[#171722]/90 to-[#171722]/30" />
        <div class="relative px-7 py-16 sm:px-12">
          <p class="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#B6A4FF]">Compétitions</p>
          <h1 class="text-4xl font-extrabold sm:text-5xl">{{ game.name }}</h1>
          <p class="mt-4 text-[#C0C0CF]">{{ tournaments.length }} tournoi{{ tournaments.length > 1 ? 's' : '' }} disponible{{ tournaments.length > 1 ? 's' : '' }}</p>
        </div>
      </section>

      <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 class="text-2xl font-bold">Tournois du jeu</h2>
        <p v-if="isLoggedIn && captainTeams.length === 0" class="text-sm text-[#A7A7BA]">
          Tu n'es capitaine d'aucune équipe.
          <RouterLink to="/teams" class="font-semibold text-[#B6A4FF] hover:underline">Créer une équipe</RouterLink>
        </p>
      </div>

      <div v-if="tournaments.length === 0" class="rounded-2xl border border-[#2A2A38] bg-[#171722] p-8 text-[#A7A7BA]">
        Aucun tournoi n'est encore disponible pour ce jeu.
      </div>

      <div v-else class="grid gap-5 lg:grid-cols-2">
        <article v-for="tournament in tournaments" :key="tournament.id" class="rounded-2xl border border-[#2A2A38] bg-[#171722] p-6 sm:p-7">
          <div class="mb-5 flex items-start justify-between gap-4">
            <div>
              <h3 class="text-xl font-bold">{{ tournament.name }}</h3>
              <p class="mt-2 text-sm text-[#A7A7BA]">
                {{ (entriesByTournament[tournament.id] ?? []).filter(e => e.status === 'accepted').length }} équipe(s) inscrite(s)
                <template v-if="tournament.maxTeams"> · {{ tournament.maxTeams }} places max.</template>
              </p>
            </div>
            <span class="shrink-0 rounded-full border border-[#9683EC]/30 bg-[#9683EC]/10 px-3 py-1 text-xs font-semibold text-[#B6A4FF]">
              {{ statusLabel(tournament.status) }}
            </span>
          </div>

          <RouterLink :to="`/tournaments/${tournament.id}`" class="mb-6 inline-block text-sm font-semibold text-[#B6A4FF] hover:underline">
            Voir le tournoi →
          </RouterLink>

          <div class="border-t border-[#2A2A38] pt-5">
            <p v-for="entry in myEntries(tournament.id)" :key="entry.id" class="mb-3 text-sm font-semibold" :class="entry.status === 'accepted' ? 'text-success' : entry.status === 'refused' ? 'text-danger' : 'text-warning'">{{ entry.team?.name ?? captainTeams.find(t => t.id === entry.teamId)?.name }} : {{ entry.status === 'accepted' ? 'Inscription acceptée' : entry.status === 'refused' ? 'Inscription refusée' : 'Inscription en attente' }}</p>

            <p v-if="!isLoggedIn" class="text-sm text-[#A7A7BA]">
              <RouterLink to="/login" class="font-semibold text-[#B6A4FF] hover:underline">Connecte-toi</RouterLink>
              pour inscrire ton équipe.
            </p>
            <p v-else-if="!canRegister(tournament)" class="text-sm text-[#A7A7BA]">Les inscriptions sont fermées pour ce tournoi.</p>
            <p v-else-if="captainTeams.length === 0" class="text-sm text-[#A7A7BA]">Crée d'abord une équipe pour participer.</p>
            <p v-else-if="availableTeams(tournament.id).length === 0" class="text-sm text-[#A7A7BA]">Toutes tes équipes ont déjà envoyé une demande.</p>

            <form v-else class="flex flex-col gap-3 sm:flex-row" @submit.prevent="submitRegistration(tournament)">
              <label class="sr-only" :for="`team-${tournament.id}`">Choisir mon équipe</label>
              <select
                :id="`team-${tournament.id}`"
                v-model.number="selectedTeams[tournament.id]"
                required
                class="min-w-0 flex-1 rounded-xl border border-[#343447] bg-[#0B0B10] px-4 py-3 text-sm text-white outline-none focus:border-[#9683EC]"
              >
                <option :value="undefined" disabled>Sélectionner mon équipe</option>
                <option v-for="team in availableTeams(tournament.id)" :key="team.id" :value="team.id">
                  {{ team.name }}{{ team.tag ? ` [${team.tag}]` : '' }}
                </option>
              </select>
              <button
                type="submit"
                :disabled="registering[tournament.id] || !selectedTeams[tournament.id]"
                class="rounded-xl bg-[#9683EC] px-5 py-3 text-sm font-bold text-[#0B0B10] transition hover:bg-[#B2A3F4] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {{ registering[tournament.id] ? 'Inscription…' : 'Inscrire mon équipe' }}
              </button>
            </form>

            <p v-if="registrationErrors[tournament.id]" role="alert" class="mt-3 text-sm text-red-300">{{ registrationErrors[tournament.id] }}</p>
            <p v-if="registrationSuccess[tournament.id]" role="status" class="mt-3 text-sm text-emerald-300">{{ registrationSuccess[tournament.id] }}</p>
          </div>
        </article>
      </div>
    </template>
  </main>
</template>
