<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import TournamentBracket from '@/components/tournaments/TournamentBracket.vue'
import {
  getTournament, getTournamentMatches, getTournamentEntries,
  type Tournament, type TournamentMatch, type Entry,
} from '@/services/tournaments'
import {
  createPrediction, listMyPredictions, updatePrediction, type Prediction,
} from '@/services/predictions'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
// Mes pronostics indexés par id de match, pour un accès direct depuis le bracket.
const predictions = ref(new Map<number, Prediction>())
const pendingMatchId = ref<number | null>(null)
const predictionMessage = ref('')
const predictionError = ref('')
let messageTimer: ReturnType<typeof setTimeout> | undefined

// Charge mes pronostics (aucun si je ne suis pas connecté).
async function loadPredictions() {
  if (!auth.isAuthenticated) {
    predictions.value = new Map()
    return
  }
  try {
    const { predictions: list } = await listMyPredictions()
    predictions.value = new Map(list.map(p => [p.matchId, p]))
  } catch {
    // Le bracket reste consultable même si les pronostics ne chargent pas.
  }
}

// Message de confirmation affiché 3 secondes.
function flash(message: string) {
  predictionMessage.value = message
  if (messageTimer) clearTimeout(messageTimer)
  messageTimer = setTimeout(() => { predictionMessage.value = '' }, 3000)
}

// Clic sur une équipe du bracket : crée le pronostic, ou le modifie s'il existe déjà.
async function onPredict(match: TournamentMatch, entryId: number) {
  predictionError.value = ''
  pendingMatchId.value = match.id // bloque les doubles clics pendant l'envoi
  try {
    const existing = predictions.value.get(match.id)
    const saved = existing
      ? await updatePrediction(match.id, existing.id, entryId)
      : await createPrediction(match.id, entryId)
    // Nouvelle Map pour que Vue détecte le changement et rafraîchisse le bracket.
    predictions.value = new Map(predictions.value).set(match.id, { ...existing, ...saved })
    flash(existing ? 'Pronostic modifié.' : 'Pronostic enregistré.')
  } catch (err) {
    predictionError.value = err instanceof Error ? err.message : 'Impossible d’enregistrer le pronostic.'
    // Resynchroniser avec le serveur (ex. match commencé entre-temps, pronostic déjà existant).
    await loadPredictions()
  } finally {
    pendingMatchId.value = null
  }
}

const route = useRoute()
const tournament = ref<Tournament | null>(null)
const matches = ref<TournamentMatch[]>([])
const entries = ref<Entry[]>([])
const acceptedEntries = computed(() => entries.value.filter(e => e.status === 'accepted'))
const loading = ref(true)
const error = ref('')
const bracketError = ref('')

let refreshTimer: ReturnType<typeof setInterval> | undefined
const updatingBracket = ref(false)

const id = computed(() => Number(route.params.id))

async function load() {
  loading.value = true
  error.value = ''
  bracketError.value = ''
  tournament.value = null
  matches.value = []
  entries.value = []
  if (!Number.isInteger(id.value) || id.value < 1) {
    error.value = 'Identifiant de tournoi invalide.'
    loading.value = false
    return
  }
  try {
    const result = await getTournament(id.value)
    tournament.value = result
    const [matchesResult, entriesResult] = await Promise.allSettled([
      getTournamentMatches(id.value),
      getTournamentEntries(id.value),
    ])
    if (matchesResult.status === 'fulfilled') matches.value = matchesResult.value
    else bracketError.value = 'Impossible de charger les matchs de ce tournoi.'
    if (entriesResult.status === 'fulfilled') entries.value = entriesResult.value
    else entries.value = result.tournamentEntries ?? []
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Impossible de charger ce tournoi.'
  } finally {
    loading.value = false
  }
}

async function refreshBracket() {
  if (!Number.isInteger(id.value) || updatingBracket.value) return
  updatingBracket.value = true
  try {
    const currentId = id.value
    const [newMatches, newEntries] = await Promise.all([getTournamentMatches(currentId), getTournamentEntries(currentId)])
    if (id.value !== currentId) return
    // Un match pronostiqué a changé d'état : ses points ont pu être attribués.
    const settled = newMatches.some(m => predictions.value.has(m.id) &&
      matches.value.find(old => old.id === m.id)?.status !== m.status)
    matches.value = newMatches
    if (settled) void loadPredictions()
    entries.value = newEntries
    bracketError.value = ''
  } catch {
    bracketError.value = 'Impossible d’actualiser les matchs.'
  } finally {
    updatingBracket.value = false
  }
}

function dateText(value?: string | null) {
  if (!value) return 'À définir'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'À définir' :
    new Intl.DateTimeFormat('fr-CH', { dateStyle: 'long' }).format(date)
}

watch(id, load)
onMounted(() => {
  load()
  void loadPredictions()
  refreshTimer = setInterval(() => {
    if (!document.hidden) void refreshBracket()
  }, 2000)
})
onUnmounted(() => {
  if (refreshTimer) clearInterval(refreshTimer)
  if (messageTimer) clearTimeout(messageTimer)
})
</script>

<template>
  <main class="min-h-[calc(100vh-4.5rem)] bg-background text-text-primary">
    <div class="mx-auto max-w-7xl px-5 py-10 sm:px-6 lg:px-8">
      <RouterLink to="/tournaments" class="inline-flex items-center gap-2 text-sm text-text-secondary transition-colors hover:text-primary">← Retour aux tournois</RouterLink>

      <div v-if="loading" class="mt-10 space-y-5" aria-busy="true">
        <div class="h-32 animate-pulse rounded-2xl bg-surface"></div>
        <div class="h-80 animate-pulse rounded-2xl bg-surface"></div>
      </div>
      <div v-else-if="error" class="mt-10 rounded-2xl border border-danger/30 bg-danger/10 p-8 text-center">
        <p class="font-semibold text-danger">{{ error }}</p>
        <button type="button" @click="load" class="mt-4 rounded-xl bg-primary px-5 py-3 font-semibold text-background">Réessayer</button>
      </div>
      <template v-else-if="tournament">
        <section class="relative mt-8 overflow-hidden rounded-3xl border border-primary/20 bg-surface p-7 sm:p-10">
          <div class="pointer-events-none absolute -top-40 right-0 size-96 rounded-full bg-primary/15 blur-[90px]"></div>
          <div class="relative">
            <div class="flex flex-wrap items-center gap-3">
              <span class="rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary">{{ tournament.game?.name ?? 'Esport' }}</span>
              <span class="rounded-full border border-border-custom px-3 py-1.5 text-xs text-text-secondary">{{ tournament.status }}</span>
            </div>
            <h1 class="mt-5 max-w-3xl text-3xl font-black tracking-tight sm:text-5xl">{{ tournament.name }}</h1>
            <p v-if="tournament.description" class="mt-5 max-w-3xl leading-7 text-text-secondary">{{ tournament.description }}</p>
            <div class="mt-8 grid gap-3 sm:grid-cols-3">
              <div class="rounded-xl border border-border-custom bg-background/60 p-4">
                <p class="text-xs text-text-muted">Début</p>
                <p class="mt-2 text-sm font-semibold">{{ dateText(tournament.startsAt) }}</p>
              </div>
              <div class="rounded-xl border border-border-custom bg-background/60 p-4">
                <p class="text-xs text-text-muted">Équipes inscrites</p>
                <p class="mt-2 text-sm font-semibold">{{ acceptedEntries.length }} / {{ tournament.maxTeams }}</p>
              </div>
              <div class="rounded-xl border border-border-custom bg-background/60 p-4">
                <p class="text-xs text-text-muted">Matchs créés</p>
                <p class="mt-2 text-sm font-semibold">{{ matches.length }}</p>
              </div>
            </div>
          </div>
        </section>

        <div class="mt-9">
          <div v-if="bracketError" role="alert" class="mb-5 rounded-xl border border-danger/30 bg-danger/10 p-4 text-sm text-danger">{{ bracketError }}</div>
          <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
            <span class="text-xs text-text-muted">Synchronisation automatique environ toutes les 2 secondes</span>
            <button type="button" :disabled="updatingBracket" @click="refreshBracket"
              class="rounded-lg border border-border-custom px-4 py-2 text-xs font-semibold text-primary transition-colors hover:border-primary disabled:opacity-50">
              {{ updatingBracket ? 'Actualisation…' : 'Actualiser le bracket' }}
            </button>
          </div>
          <!-- Explication des pronostics, ou invitation à se connecter -->
          <div class="mb-4 rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm text-text-secondary">
            <template v-if="auth.isAuthenticated">
              <strong class="text-text-primary">Pronostics :</strong> clique sur l’équipe que tu vois gagner.
              Tu peux changer d’avis jusqu’au début du match. Bon pronostic = 3 points.
              <RouterLink to="/predictions" class="ml-1 font-semibold text-primary hover:underline">Mes pronostics →</RouterLink>
            </template>
            <template v-else>
              <RouterLink to="/login" class="font-semibold text-primary hover:underline">Connecte-toi</RouterLink>
              pour pronostiquer le vainqueur des matchs et gagner des points.
            </template>
          </div>
          <div v-if="predictionError" role="alert" class="mb-4 rounded-xl border border-danger/30 bg-danger/10 p-4 text-sm text-danger">{{ predictionError }}</div>
          <div v-if="predictionMessage" role="status" class="mb-4 rounded-xl border border-success/30 bg-success/10 p-4 text-sm text-success">{{ predictionMessage }}</div>
          <TournamentBracket :matches="matches" :entries="acceptedEntries"
            :predictions="predictions" :can-predict="auth.isAuthenticated" :pending-match-id="pendingMatchId"
            @predict="onPredict" />
        </div>

        <section class="mt-10 rounded-3xl border border-border-custom bg-surface p-6 sm:p-8">
          <div class="mb-6 flex items-center justify-between gap-4">
            <div>
              <p class="text-xs font-bold tracking-[0.18em] text-primary uppercase">Participants</p>
              <h2 class="mt-2 text-xl font-bold">Inscriptions des équipes</h2>
            </div>
            <span class="text-sm text-text-muted">{{ acceptedEntries.length }} équipe(s) acceptée(s)</span>
          </div>
          <p v-if="!entries.length" class="rounded-xl border border-dashed border-border-custom p-6 text-sm text-text-secondary">Aucune équipe à afficher pour le moment.</p>
          <div v-else class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div v-for="entry in entries" :key="entry.id" class="flex items-center gap-3 rounded-xl border border-border-custom bg-background-secondary p-4">
              <span class="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-xs font-bold text-primary">{{ (entry.team?.tag ?? 'LL').slice(0, 3).toUpperCase() }}</span>
              <div class="min-w-0"><p class="truncate text-sm font-semibold">{{ entry.team?.name ?? `Équipe #${entry.teamId ?? entry.id}` }}</p><p class="mt-1 text-xs" :class="entry.status === 'accepted' ? 'text-success' : entry.status === 'refused' ? 'text-danger' : 'text-warning'">{{ entry.status === 'accepted' ? 'Acceptée' : entry.status === 'refused' ? 'Refusée' : 'En attente' }}</p></div>
            </div>
          </div>
        </section>
      </template>
    </div>
  </main>
</template>
