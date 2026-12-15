<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import {
  deletePrediction, isPredictionOpen, listMyPredictions, type Prediction,
} from '@/services/predictions'
import type { Entry } from '@/services/tournaments'

const auth = useAuthStore()
const predictions = ref<Prediction[]>([])
const totalPoints = ref(0)
const loading = ref(true)
const error = ref('')
const deletingId = ref<number | null>(null)

// Statistiques : pronostics évalués, et parmi eux ceux qui ont rapporté des points.
const settledCount = computed(() => predictions.value.filter(p => p.pointsEarned != null).length)
const correctCount = computed(() => predictions.value.filter(p => (p.pointsEarned ?? 0) > 0).length)

async function load() {
  loading.value = true
  error.value = ''
  try {
    const result = await listMyPredictions()
    predictions.value = result.predictions
    totalPoints.value = result.totalPoints
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Impossible de charger vos pronostics.'
  } finally {
    loading.value = false
  }
}

// Suppression après confirmation ; le total ne change pas (pronostic pas encore évalué).
async function remove(prediction: Prediction) {
  if (!window.confirm('Supprimer ce pronostic ?')) return
  deletingId.value = prediction.id
  error.value = ''
  try {
    await deletePrediction(prediction.matchId, prediction.id)
    predictions.value = predictions.value.filter(p => p.id !== prediction.id)
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Impossible de supprimer ce pronostic.'
  } finally {
    deletingId.value = null
  }
}

function teamName(entry?: Entry | null) {
  return entry?.team?.name ?? 'À déterminer'
}

// Nom de l'équipe pronostiquée, retrouvée parmi les deux équipes du match.
function pickedName(prediction: Prediction) {
  const match = prediction.match
  if (!match) return `Équipe #${prediction.predictedWinnerEntryId}`
  return prediction.predictedWinnerEntryId === match.homeEntryId
    ? teamName(match.homeEntry)
    : teamName(match.awayEntry)
}

// État affiché : Gagné / Perdu une fois évalué, sinon Modifiable ou En attente du résultat.
function statusLabel(prediction: Prediction) {
  if (prediction.pointsEarned != null) {
    return prediction.pointsEarned > 0 ? 'Gagné' : 'Perdu'
  }
  if (prediction.match && isPredictionOpen(prediction.match)) return 'Modifiable'
  return 'En attente du résultat'
}

function statusClass(prediction: Prediction) {
  if (prediction.pointsEarned != null) {
    return prediction.pointsEarned > 0
      ? 'border-success/30 bg-success/10 text-success'
      : 'border-danger/30 bg-danger/10 text-danger'
  }
  return 'border-primary/30 bg-primary/10 text-primary'
}

function dateText(value?: string | null) {
  if (!value) return 'Date à définir'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Date à définir' :
    new Intl.DateTimeFormat('fr-CH', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

onMounted(() => {
  if (auth.isAuthenticated) void load()
  else loading.value = false
})
</script>

<template>
  <main class="min-h-[calc(100vh-4.5rem)] bg-background text-text-primary">
    <div class="mx-auto max-w-5xl px-5 py-10 sm:px-6 lg:px-8">
      <p class="text-xs font-bold tracking-[0.18em] text-primary uppercase">Pronostics</p>
      <h1 class="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Mes pronostics</h1>
      <p class="mt-3 max-w-2xl text-text-secondary">
        Choisis le vainqueur d’un match depuis le bracket d’un tournoi, jusqu’au début du match.
        Chaque bon pronostic rapporte 3 points, attribués dès la saisie du résultat.
      </p>

      <div v-if="!auth.isAuthenticated" class="mt-10 rounded-2xl border border-border-custom bg-surface p-8 text-center">
        <p class="font-semibold">Connecte-toi pour voir et faire tes pronostics.</p>
        <RouterLink to="/login" class="mt-4 inline-block rounded-xl bg-primary px-5 py-3 font-semibold text-background">Se connecter</RouterLink>
      </div>

      <div v-else-if="loading" class="mt-10 space-y-4" aria-busy="true">
        <div class="h-28 animate-pulse rounded-2xl bg-surface"></div>
        <div class="h-20 animate-pulse rounded-2xl bg-surface"></div>
        <div class="h-20 animate-pulse rounded-2xl bg-surface"></div>
      </div>

      <template v-else>
        <div v-if="error" role="alert" class="mt-8 rounded-xl border border-danger/30 bg-danger/10 p-4 text-sm text-danger">
          {{ error }}
          <button type="button" class="ml-2 font-semibold underline" @click="load">Réessayer</button>
        </div>

        <!-- Résumé : total de points et taux de réussite -->
        <section class="mt-8 grid gap-3 sm:grid-cols-3">
          <div class="rounded-2xl border border-primary/30 bg-primary/10 p-5">
            <p class="text-xs text-text-muted">Total de points</p>
            <p class="mt-2 text-3xl font-black text-primary tabular-nums">{{ totalPoints }}</p>
          </div>
          <div class="rounded-2xl border border-border-custom bg-surface p-5">
            <p class="text-xs text-text-muted">Pronostics</p>
            <p class="mt-2 text-3xl font-black tabular-nums">{{ predictions.length }}</p>
          </div>
          <div class="rounded-2xl border border-border-custom bg-surface p-5">
            <p class="text-xs text-text-muted">Bons pronostics</p>
            <p class="mt-2 text-3xl font-black tabular-nums">{{ correctCount }} / {{ settledCount }}</p>
          </div>
        </section>

        <div v-if="!predictions.length" class="mt-8 rounded-2xl border border-dashed border-border-custom p-8 text-center text-text-secondary">
          Aucun pronostic pour le moment.
          <RouterLink to="/tournaments" class="ml-1 font-semibold text-primary hover:underline">Voir les tournois →</RouterLink>
        </div>

        <!-- Liste des pronostics, du plus récent au plus ancien -->
        <ul v-else class="mt-8 space-y-3">
          <li v-for="prediction in predictions" :key="prediction.id"
            class="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-custom bg-surface p-5">
            <div class="min-w-0">
              <p class="text-xs text-text-muted">
                {{ prediction.match?.tournament?.name ?? 'Tournoi' }} · {{ dateText(prediction.match?.scheduledAt) }}
              </p>
              <p class="mt-1 font-semibold">
                {{ teamName(prediction.match?.homeEntry) }}
                <span class="text-text-muted">vs</span>
                {{ teamName(prediction.match?.awayEntry) }}
                <span v-if="prediction.match?.status === 'completed'" class="ml-1 text-sm text-text-secondary tabular-nums">
                  ({{ prediction.match.homeScore }} – {{ prediction.match.awayScore }})
                </span>
              </p>
              <p class="mt-1 text-sm text-text-secondary">
                Mon vainqueur : <span class="font-semibold text-primary">{{ pickedName(prediction) }}</span>
              </p>
            </div>
            <!-- Actions : modifier/supprimer seulement tant que le match n'a pas commencé -->
            <div class="flex items-center gap-3">
              <span class="rounded-full border px-3 py-1 text-xs font-semibold" :class="statusClass(prediction)">
                {{ statusLabel(prediction) }}
                <template v-if="prediction.pointsEarned != null"> · {{ prediction.pointsEarned }} pt{{ prediction.pointsEarned > 1 ? 's' : '' }}</template>
              </span>
              <RouterLink v-if="prediction.match?.tournamentId"
                :to="`/tournaments/${prediction.match.tournamentId}`"
                class="text-xs font-semibold text-primary hover:underline">
                {{ prediction.match && isPredictionOpen(prediction.match) ? 'Modifier' : 'Voir le bracket' }}
              </RouterLink>
              <button v-if="prediction.match && isPredictionOpen(prediction.match)" type="button"
                :disabled="deletingId === prediction.id"
                class="text-xs font-semibold text-danger hover:underline disabled:opacity-50"
                @click="remove(prediction)">
                Supprimer
              </button>
            </div>
          </li>
        </ul>
      </template>
    </div>
  </main>
</template>
