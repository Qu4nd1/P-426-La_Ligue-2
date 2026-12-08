<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { listGames, type Game } from '@/services/games'

const games = ref<Game[]>([])
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    games.value = await listGames()
  } catch {
    error.value = 'Impossible de charger les jeux. Réessaie plus tard.'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <main class="mx-auto max-w-7xl px-5 py-12 text-white sm:px-8">
    <div class="mb-10">
      <p class="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-[#9683EC]">La Ligue</p>
      <h1 class="text-4xl font-extrabold tracking-tight sm:text-5xl">Explore les jeux</h1>
      <p class="mt-4 max-w-2xl text-[#A7A7BA]">
        Trouve ton jeu, découvre ses tournois et rejoins la compétition avec ton équipe.
      </p>
    </div>

    <p v-if="loading" class="text-[#A7A7BA]">Chargement des jeux…</p>
    <p v-else-if="error" role="alert" class="text-red-300">{{ error }}</p>
    <p v-else-if="games.length === 0" class="rounded-2xl border border-[#2A2A38] bg-[#171722] p-8 text-[#A7A7BA]">
      Aucun jeu disponible pour le moment.
    </p>

    <div v-else class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <RouterLink
        v-for="game in games"
        :key="game.id"
        :to="{ name: 'game-detail', params: { id: game.id } }"
        class="group overflow-hidden rounded-2xl border border-[#2A2A38] bg-[#171722] transition duration-300 hover:-translate-y-1 hover:border-[#9683EC] hover:shadow-[0_15px_45px_rgba(150,131,236,0.12)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9683EC]"
      >
        <div class="relative h-52 overflow-hidden bg-[#222232]">
          <img
            v-if="game.imageUrl"
            :src="game.imageUrl"
            :alt="game.name"
            class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div v-else class="flex h-full items-center justify-center text-6xl font-black text-[#9683EC]/40">
            {{ game.name.slice(0, 1).toUpperCase() }}
          </div>
          <div class="absolute inset-0 bg-gradient-to-t from-[#171722] via-transparent to-transparent" />
        </div>
        <div class="flex items-center justify-between gap-4 p-6">
          <div>
            <h2 class="text-xl font-bold">{{ game.name }}</h2>
            <p class="mt-1 text-sm text-[#A7A7BA]">
              {{ game.tournaments?.length ?? 'Découvrir les' }} tournois
            </p>
          </div>
          <span class="flex size-10 items-center justify-center rounded-full bg-[#9683EC]/15 text-xl text-[#B6A4FF] transition group-hover:bg-[#9683EC] group-hover:text-[#0B0B10]">→</span>
        </div>
      </RouterLink>
    </div>
  </main>
</template>
