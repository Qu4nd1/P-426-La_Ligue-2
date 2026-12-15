<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import {
  combatGames,
  getMatchStatistics,
  saveMatchStatistics,
  type MatchStatistics,
} from '@/services/rankings'

const route = useRoute()
const matchId = Number(route.params.id)
const data = ref<MatchStatistics | null>(null)
const loading = ref(true)
const busy = ref(false)
const error = ref('')
const success = ref('')
const rocket = computed(() => data.value?.game.slug === 'rocket-league')
const combat = computed(() => combatGames.includes(data.value?.game.slug ?? ''))
const metrics = computed(() =>
  combat.value
    ? ([
        { key: 'kills', label: 'Kills' },
        { key: 'deaths', label: 'Deaths' },
        { key: 'assists', label: 'Assists' },
      ] as const)
    : rocket.value
      ? ([
          { key: 'goals', label: 'Buts' },
          { key: 'assists', label: 'Passes' },
          { key: 'saves', label: 'Arrêts' },
        ] as const)
      : [],
)
const participants = computed(() => data.value?.players.filter((p) => p.participated) ?? [])
const field =
  'w-20 rounded-xl border border-border-custom bg-background px-3 py-2.5 text-center text-sm outline-none focus:border-primary disabled:opacity-40'

async function load() {
  loading.value = true
  error.value = ''
  success.value = ''
  try {
    data.value = await getMatchStatistics(matchId)
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Chargement impossible.'
  } finally {
    loading.value = false
  }
}

async function save() {
  if (busy.value || !data.value) return
  error.value = ''
  success.value = ''
  if (new Set(participants.value.map((p) => p.userId)).size !== participants.value.length) {
    error.value = 'Un joueur ne peut représenter qu’une équipe par match.'
    return
  }
  if (
    participants.value.some((p) =>
      metrics.value.some((m) => !Number.isInteger(p[m.key]) || p[m.key] < 0 || p[m.key] > 100000),
    )
  ) {
    error.value = 'Saisis des statistiques entières comprises entre 0 et 100 000.'
    return
  }
  if (!window.confirm('Enregistrer ces participations et remplacer les statistiques de ce match ?'))
    return
  busy.value = true
  try {
    await saveMatchStatistics(matchId, data.value.players)
    success.value = 'Statistiques enregistrées. Les classements sont à jour.'
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Enregistrement impossible.'
  } finally {
    busy.value = false
  }
}
onMounted(load)
</script>

<template>
  <div class="relative min-h-screen bg-background px-5 py-10 sm:px-8">
    <div
      class="pointer-events-none absolute right-0 top-0 size-72 rounded-full bg-primary/10 blur-[110px]"
    ></div>
    <div class="relative mx-auto max-w-7xl">
      <RouterLink
        to="/admin"
        class="mb-6 inline-flex text-sm font-semibold text-primary transition hover:text-primary-hover"
        >← Retour à l’administration</RouterLink
      >
      <p class="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-primary">
        La Ligue / Administration
      </p>
      <h1 class="text-4xl font-black tracking-tight sm:text-5xl">
        Statistiques du match #{{ matchId }}
      </h1>
      <p v-if="data" class="mt-3 text-text-secondary">
        {{ data.tournament }} · {{ data.game.name }}
      </p>
      <p
        v-if="error"
        role="alert"
        class="mt-6 rounded-xl border border-danger/30 bg-danger/10 p-4 text-sm text-danger"
      >
        {{ error }}
      </p>
      <p
        v-if="success"
        role="status"
        class="mt-6 rounded-xl border border-success/30 bg-success/10 p-4 text-sm text-success"
      >
        {{ success }}
      </p>
      <div
        v-if="loading"
        class="mt-8 h-64 animate-pulse rounded-3xl border border-border-custom bg-surface"
      ></div>
      <form v-else-if="data" class="mt-8 space-y-6" @submit.prevent="save">
        <p class="text-sm text-text-secondary">
          Coche uniquement les joueurs qui ont réellement participé au match, puis saisis leurs
          performances. Les joueurs décochés ne seront pas comptabilisés.
        </p>
        <article
          v-for="team in data.teams"
          :key="team.id"
          class="overflow-hidden rounded-3xl border border-border-custom bg-surface"
        >
          <h2 class="border-b border-border-custom p-5 text-lg font-bold">{{ team.name }}</h2>
          <p
            v-if="!data.players.some((p) => p.teamId === team.id)"
            class="p-6 text-sm text-text-muted"
          >
            Aucun membre trouvé à la date du match.
          </p>
          <div v-else class="overflow-x-auto">
            <table class="w-full whitespace-nowrap text-left text-sm">
              <thead class="bg-background-secondary text-xs uppercase text-text-muted">
                <tr>
                  <th class="px-5 py-4">Joueur</th>
                  <th class="px-4 py-4 text-center">Participation</th>
                  <th v-for="metric in metrics" :key="metric.key" class="px-4 py-4 text-center">
                    {{ metric.label }}
                  </th>
                </tr>
              </thead>
              <tbody class="divide-y divide-border-custom">
                <tr
                  v-for="p in data.players.filter((p) => p.teamId === team.id)"
                  :key="p.userId"
                  class="transition-colors hover:bg-primary/5"
                >
                  <td class="px-5 py-4 font-bold">{{ p.username }}</td>
                  <td class="px-4 py-4 text-center">
                    <input
                      v-model="p.participated"
                      type="checkbox"
                      :disabled="busy"
                      :aria-label="`Participation de ${p.username}`"
                      class="size-5 accent-primary"
                    />
                  </td>
                  <td v-for="metric in metrics" :key="metric.key" class="px-4 py-4 text-center">
                    <input
                      v-model.number="p[metric.key]"
                      type="number"
                      min="0"
                      max="100000"
                      step="1"
                      required
                      :disabled="busy || !p.participated"
                      :aria-label="`${metric.label} de ${p.username}`"
                      :class="field"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </article>
        <div class="flex flex-wrap items-center justify-between gap-4">
          <p class="text-sm text-text-secondary">
            {{ participants.length }} participation(s) sélectionnée(s)
          </p>
          <button
            type="submit"
            :disabled="busy"
            class="rounded-xl bg-primary px-6 py-3 text-sm font-bold text-background transition hover:bg-primary-hover disabled:opacity-40"
          >
            {{ busy ? 'Enregistrement...' : 'Enregistrer les statistiques' }}
          </button>
        </div>
      </form>
      <button
        v-else
        class="mt-6 rounded-xl border border-border-custom px-4 py-2 text-sm hover:border-primary"
        @click="load"
      >
        Réessayer
      </button>
    </div>
  </div>
</template>
