<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { listTournaments, type Tournament } from '@/services/tournaments'

const tournaments = ref<Tournament[]>([])
const loading = ref(true)
const error = ref('')
const search = ref('')
const filter = ref('all')

const statuses = [
  { label: 'Tous', value: 'all' },
  { label: 'Ouverts', value: 'open' },
  { label: 'En cours', value: 'ongoing' },
  { label: 'Terminés', value: 'completed' },
]

const filtered = computed(() => tournaments.value.filter(t => {
  const text = `${t.name} ${t.game?.name ?? ''}`.toLowerCase()
  const matchesSearch = text.includes(search.value.trim().toLowerCase())
  const matchesStatus = filter.value === 'all' || t.status === filter.value
  return matchesSearch && matchesStatus
}))

async function refresh() {
  loading.value = true
  error.value = ''
  try {
    tournaments.value = await listTournaments()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Impossible de charger les tournois.'
  } finally {
    loading.value = false
  }
}

function formatDate(value: string) {
  if (!value) return 'À définir'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'À définir' : new Intl.DateTimeFormat('fr-CH', { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
}

function statusLabel(status: string) {
  return ({ open: 'Inscriptions ouvertes', ongoing: 'En cours', completed: 'Terminé', draft: 'Brouillon' } as Record<string, string>)[status] ?? status
}

onMounted(refresh)
</script>

<template>
  <main class="min-h-[calc(100vh-4.5rem)] bg-background text-text-primary">
    <section class="relative overflow-hidden border-b border-border-custom">
      <div class="pointer-events-none absolute -top-56 left-1/3 size-[600px] rounded-full bg-primary/10 blur-[125px]" aria-hidden="true"></div>
      <div class="relative mx-auto max-w-7xl px-5 py-16 sm:px-6 lg:px-8 lg:py-20">
        <p class="text-xs font-bold tracking-[0.2em] text-primary uppercase">L'arène des compétitions</p>
        <h1 class="mt-4 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">La compétition <span class="bg-linear-to-r from-primary-deep via-primary to-primary-hover bg-clip-text text-transparent">commence ici.</span></h1>
        <p class="mt-5 max-w-2xl text-base leading-7 text-text-secondary">Découvre les tournois de La Ligue, suis les résultats et visualise le parcours des équipes jusqu'à la finale.</p>
      </div>
    </section>

    <section class="mx-auto max-w-7xl px-5 py-12 sm:px-6 lg:px-8">
      <div class="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div>
          <h2 class="text-2xl font-bold">Explorer les tournois</h2>
          <p class="mt-1 text-sm text-text-muted">Données chargées depuis ton API AdonisJS</p>
        </div>
        <label class="block w-full lg:max-w-sm">
          <span class="sr-only">Rechercher un tournoi ou un jeu</span>
          <input v-model="search" type="search" placeholder="Rechercher un tournoi, un jeu…"
            class="w-full rounded-xl border border-border-custom bg-surface px-4 py-3 text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary/20" />
        </label>
      </div>

      <div class="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filtrer par statut">
        <button v-for="status in statuses" :key="status.value" type="button" @click="filter = status.value"
          class="rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors"
          :class="filter === status.value ? 'border-primary/50 bg-primary/15 text-primary' : 'border-border-custom bg-surface text-text-secondary hover:border-primary/40 hover:text-text-primary'">
          {{ status.label }}
        </button>
      </div>

      <div v-if="loading" class="grid gap-5 md:grid-cols-2 xl:grid-cols-3" aria-busy="true">
        <div v-for="number in 6" :key="number" class="h-64 animate-pulse rounded-2xl border border-border-custom bg-surface"></div>
      </div>
      <div v-else-if="error" class="rounded-2xl border border-danger/30 bg-danger/10 p-8 text-center">
        <p class="font-medium text-danger">{{ error }}</p>
        <button type="button" @click="refresh" class="mt-4 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-background">Réessayer</button>
      </div>
      <div v-else-if="filtered.length === 0" class="rounded-2xl border border-dashed border-border-custom bg-surface p-12 text-center">
        <p class="text-lg font-semibold">Aucun tournoi à afficher</p>
        <p class="mt-2 text-sm text-text-secondary">{{ tournaments.length ? 'Essaie de modifier les filtres.' : 'Les tournois ajoutés dans AdonisJS apparaîtront ici.' }}</p>
      </div>
      <div v-else class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <RouterLink v-for="tournament in filtered" :key="tournament.id" :to="`/tournaments/${tournament.id}`"
          class="group flex flex-col overflow-hidden rounded-2xl border border-border-custom bg-surface transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-[0_20px_38px_#9683EC13]">
          <div class="relative flex h-36 items-start justify-between overflow-hidden border-b border-border-custom bg-[#1C1A2B] p-5">
            <div class="absolute -top-20 right-0 size-56 rounded-full bg-primary/20 blur-[65px]"></div>
            <span class="relative rounded-lg border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">{{ tournament.game?.name ?? 'Esport' }}</span>
            <span class="relative rounded-lg border border-border-custom bg-[#101017]/80 px-3 py-1.5 text-[11px] text-text-secondary">{{ statusLabel(tournament.status) }}</span>
            <div class="absolute right-6 bottom-3 text-5xl font-black tracking-tighter text-primary/20">LL</div>
          </div>
          <div class="flex flex-1 flex-col p-6">
            <h3 class="line-clamp-2 text-xl font-bold tracking-tight group-hover:text-primary-hover">{{ tournament.name }}</h3>
            <p class="mt-3 line-clamp-2 text-sm leading-6 text-text-secondary">{{ tournament.description || 'Rejoins les équipes en compétition et suis le tableau des matchs.' }}</p>
            <div class="mt-6 flex items-center justify-between border-t border-border-custom pt-4 text-xs text-text-muted">
              <span>Début : {{ formatDate(tournament.startsAt) }}</span>
              <span>{{ tournament.maxTeams }} équipes max.</span>
            </div>
            <span class="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary">Voir le tournoi <span class="transition-transform group-hover:translate-x-1">→</span></span>
          </div>
        </RouterLink>
      </div>
    </section>
  </main>
</template>
