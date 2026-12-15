<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { listGames } from '@/services/games'
import { getRankings, combatGames, type TeamRanking, type PlayerRanking } from '@/services/rankings'
import type { Game } from '@/services/tournaments'

const tab = ref<'teams' | 'players'>('teams')
const games = ref<Game[]>([])
const gameId = ref<number | null>(null)
const teams = ref<TeamRanking[]>([])
const players = ref<PlayerRanking[]>([])
const search = ref('')
const loading = ref(true)
const error = ref('')
let requestId = 0

const game = computed(() => games.value.find((g) => g.id === gameId.value))
const combat = computed(() => combatGames.includes(game.value?.slug ?? ''))
const rocket = computed(() => game.value?.slug === 'rocket-league')
const podium = computed(() => teams.value.filter((team) => team.rank !== null).slice(0, 3))
const filteredTeams = computed(() =>
  teams.value.filter((t) =>
    `${t.name} ${t.tag}`.toLowerCase().includes(search.value.trim().toLowerCase()),
  ),
)
const filteredPlayers = computed(() =>
  players.value.filter((p) =>
    `${p.username} ${p.teams.join(' ')}`.toLowerCase().includes(search.value.trim().toLowerCase()),
  ),
)
const field =
  'rounded-xl border border-border-custom bg-background-secondary px-4 py-3 text-sm text-text-primary outline-none transition focus:border-primary'

async function refresh() {
  const id = ++requestId
  loading.value = true
  error.value = ''
  try {
    const result = await getRankings(gameId.value)
    if (id !== requestId) return
    teams.value = result.teams
    players.value = result.players
  } catch (e) {
    if (id === requestId)
      error.value = e instanceof Error ? e.message : 'Impossible de charger les classements.'
  } finally {
    if (id === requestId) loading.value = false
  }
}

async function initialize() {
  try {
    games.value = await listGames()
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Impossible de charger les jeux.'
    loading.value = false
    return
  }
  await refresh()
}

watch(gameId, refresh)
watch(tab, () => {
  search.value = ''
})
onMounted(initialize)
</script>

<template>
  <div class="relative min-h-screen overflow-hidden bg-background px-5 py-12 sm:px-8 sm:py-16">
    <div
      class="pointer-events-none absolute -right-24 -top-24 size-[420px] rounded-full bg-primary/10 blur-[120px]"
    ></div>
    <div class="relative mx-auto max-w-7xl">
      <header class="mb-9">
        <p class="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-primary">
          La Ligue / Compétition
        </p>
        <h1 class="text-4xl font-black tracking-tight sm:text-5xl">
          Au sommet de <span class="text-primary">La Ligue.</span>
        </h1>
        <p class="mt-4 max-w-2xl text-text-secondary">
          Retrouve les meilleures équipes et suis les performances des joueurs, match après match.
        </p>
      </header>
      <div class="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div
          class="flex rounded-xl border border-border-custom bg-surface p-1"
          aria-label="Type de classement"
        >
          <button
            v-for="item in [
              { id: 'teams', label: 'Classement équipes' },
              { id: 'players', label: 'Statistiques joueurs' },
            ] as const"
            :key="item.id"
            type="button"
            :aria-pressed="tab === item.id"
            class="rounded-lg px-4 py-2.5 text-sm font-bold transition-colors"
            :class="
              tab === item.id
                ? 'bg-primary text-background'
                : 'text-text-secondary hover:text-text-primary'
            "
            @click="tab = item.id"
          >
            {{ item.label }}
          </button>
        </div>
        <button
          type="button"
          class="rounded-xl border border-border-custom px-4 py-2.5 text-sm font-semibold transition hover:border-primary hover:text-primary disabled:opacity-40"
          :disabled="loading"
          @click="initialize"
        >
          Actualiser
        </button>
      </div>
      <div class="mb-7 grid gap-3 sm:grid-cols-2">
        <label class="flex flex-col gap-2 text-xs font-semibold text-text-secondary"
          >Jeu<select v-model="gameId" :class="field">
            <option :value="null">Tous les jeux</option>
            <option v-for="g in games" :key="g.id" :value="g.id">{{ g.name }}</option>
          </select></label
        >
        <label class="flex flex-col gap-2 text-xs font-semibold text-text-secondary"
          >Recherche<input
            v-model="search"
            :class="field"
            :placeholder="tab === 'teams' ? 'Nom ou tag de l’équipe' : 'Pseudo ou équipe'"
        /></label>
      </div>
      <div v-if="loading" class="space-y-4" aria-busy="true">
        <div class="h-40 animate-pulse rounded-3xl border border-border-custom bg-surface"></div>
        <div class="h-64 animate-pulse rounded-3xl border border-border-custom bg-surface"></div>
      </div>
      <div
        v-else-if="error"
        role="alert"
        class="rounded-2xl border border-danger/30 bg-danger/10 p-5 text-sm text-danger"
      >
        {{ error }} <button class="ml-3 font-bold underline" @click="initialize">Réessayer</button>
      </div>
      <Transition v-else name="ranking-fade" mode="out-in">
        <section v-if="tab === 'teams'" key="teams" class="space-y-6">
          <div v-if="podium.length && !search.trim()" class="grid gap-4 sm:grid-cols-3">
            <article
              v-for="team in podium"
              :key="team.id"
              class="relative overflow-hidden rounded-3xl border bg-surface p-6 transition duration-300 hover:-translate-y-1"
              :class="
                team.rank === 1
                  ? 'border-primary/60 bg-linear-to-br from-primary/15 to-surface'
                  : 'border-border-custom hover:border-primary/40'
              "
            >
              <div class="mb-5 flex items-center justify-between">
                <span
                  class="text-xs font-black uppercase tracking-widest"
                  :class="team.rank === 1 ? 'text-primary' : 'text-text-muted'"
                  >{{ team.rank === 1 ? 'Leader' : 'Top ' + team.rank }}</span
                ><span class="text-3xl font-black text-primary/70">#{{ team.rank }}</span>
              </div>
              <div class="flex items-center gap-3">
                <div
                  class="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-primary/20 bg-primary/10 text-sm font-black text-primary"
                >
                  <img
                    v-if="team.logoUrl"
                    :src="team.logoUrl"
                    alt=""
                    class="size-full object-cover"
                  /><span v-else>{{ team.tag }}</span>
                </div>
                <div class="min-w-0">
                  <h2 class="truncate text-lg font-black">{{ team.name }}</h2>
                  <p class="text-xs text-text-muted">
                    {{ team.played }} matchs · {{ team.wins }} victoires
                  </p>
                </div>
              </div>
              <div class="mt-5 flex items-end justify-between border-t border-border-custom pt-4">
                <div>
                  <p class="text-xs text-text-muted">Points</p>
                  <p class="text-3xl font-black">{{ team.points }}</p>
                </div>
                <span class="rounded-full bg-success/10 px-3 py-1 text-xs font-bold text-success"
                  >{{ team.winRate }} % de victoires</span
                >
              </div>
            </article>
          </div>
          <div class="overflow-hidden rounded-3xl border border-border-custom bg-surface">
            <div class="border-b border-border-custom p-5 sm:p-6">
              <h2 class="text-xl font-bold">Classement général</h2>
              <p class="mt-1 text-sm text-text-secondary">
                {{ game?.name ?? 'Tous les jeux' }} · {{ filteredTeams.length }} équipes
              </p>
            </div>
            <p v-if="!filteredTeams.length" class="p-8 text-center text-text-muted">
              Aucune équipe ne correspond à ta recherche.
            </p>
            <div v-else class="overflow-x-auto">
              <table class="w-full whitespace-nowrap text-left text-sm">
                <thead
                  class="bg-background-secondary text-xs uppercase tracking-wide text-text-muted"
                >
                  <tr>
                    <th class="px-5 py-4">Rang</th>
                    <th class="px-4 py-4">Équipe</th>
                    <th class="px-4 py-4 text-center" title="Matchs joués">MJ</th>
                    <th class="px-4 py-4 text-center" title="Victoires">V</th>
                    <th class="px-4 py-4 text-center" title="Nuls">N</th>
                    <th class="px-4 py-4 text-center" title="Défaites">D</th>
                    <th class="px-4 py-4 text-center">Pour</th>
                    <th class="px-4 py-4 text-center">Contre</th>
                    <th class="px-4 py-4 text-center">Diff.</th>
                    <th class="px-4 py-4 text-center">% V</th>
                    <th class="px-5 py-4 text-right text-primary">Pts</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-border-custom">
                  <tr
                    v-for="team in filteredTeams"
                    :key="team.id"
                    class="transition-colors hover:bg-primary/5"
                  >
                    <td
                      class="px-5 py-4 font-black"
                      :class="team.rank === 1 ? 'text-primary' : 'text-text-secondary'"
                    >
                      {{ team.rank ?? '—' }}
                    </td>
                    <td class="px-4 py-4">
                      <div class="flex items-center gap-3">
                        <div
                          class="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary/10 text-xs font-black text-primary"
                        >
                          <img
                            v-if="team.logoUrl"
                            :src="team.logoUrl"
                            alt=""
                            class="size-full object-cover"
                          /><span v-else>{{ team.tag }}</span>
                        </div>
                        <div>
                          <p class="font-bold">{{ team.name }}</p>
                          <p class="text-xs text-text-muted">{{ team.tag }}</p>
                        </div>
                      </div>
                    </td>
                    <td class="px-4 py-4 text-center">{{ team.played }}</td>
                    <td class="px-4 py-4 text-center font-semibold text-success">
                      {{ team.wins }}
                    </td>
                    <td class="px-4 py-4 text-center text-text-secondary">{{ team.draws }}</td>
                    <td class="px-4 py-4 text-center font-semibold text-danger">
                      {{ team.losses }}
                    </td>
                    <td class="px-4 py-4 text-center">{{ team.scoreFor }}</td>
                    <td class="px-4 py-4 text-center">{{ team.scoreAgainst }}</td>
                    <td
                      class="px-4 py-4 text-center"
                      :class="
                        team.difference > 0
                          ? 'text-success'
                          : team.difference < 0
                            ? 'text-danger'
                            : 'text-text-muted'
                      "
                    >
                      {{ team.difference > 0 ? '+' : '' }}{{ team.difference }}
                    </td>
                    <td class="px-4 py-4 text-center">
                      {{ team.played ? team.winRate + ' %' : '—' }}
                    </td>
                    <td class="px-5 py-4 text-right text-lg font-black text-primary">
                      {{ team.points }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <p class="text-xs leading-6 text-text-muted">
            3 points par victoire, 1 par nul, 0 par défaite. Départage : différence de scores,
            victoires, puis nom. Seuls les matchs terminés comptent, forfaits inclus. Les équipes
            sans résultat ne sont pas classées. Les scores cumulés tous jeux confondus sont
            indicatifs.
          </p>
        </section>
        <section v-else key="players" class="space-y-6">
          <div class="grid gap-4 sm:grid-cols-3">
            <div class="rounded-2xl border border-border-custom bg-surface p-5">
              <p class="text-xs font-bold uppercase tracking-widest text-text-muted">
                Joueurs classés
              </p>
              <p class="mt-3 text-3xl font-black text-primary">{{ players.length }}</p>
            </div>
            <div class="rounded-2xl border border-border-custom bg-surface p-5">
              <p class="text-xs font-bold uppercase tracking-widest text-text-muted">Leader</p>
              <p class="mt-3 truncate text-2xl font-black">{{ players[0]?.username ?? '—' }}</p>
            </div>
            <div class="rounded-2xl border border-border-custom bg-surface p-5">
              <p class="text-xs font-bold uppercase tracking-widest text-text-muted">
                Participations enregistrées
              </p>
              <p class="mt-3 text-3xl font-black">
                {{ players.reduce((sum, p) => sum + p.played, 0) }}
              </p>
            </div>
          </div>
          <div class="overflow-hidden rounded-3xl border border-border-custom bg-surface">
            <div class="border-b border-border-custom p-5 sm:p-6">
              <h2 class="text-xl font-bold">Performances individuelles</h2>
              <p class="mt-1 text-sm text-text-secondary">
                {{ game?.name ?? 'Tous les jeux' }} · {{ filteredPlayers.length }} joueurs
              </p>
              <p v-if="!game" class="mt-3 text-xs text-primary">
                Sélectionne un jeu pour afficher ses statistiques spécifiques.
              </p>
            </div>
            <p v-if="!filteredPlayers.length" class="p-8 text-center text-text-muted">
              Aucune statistique enregistrée pour cette sélection.
            </p>
            <div v-else class="overflow-x-auto">
              <table class="w-full whitespace-nowrap text-left text-sm">
                <thead
                  class="bg-background-secondary text-xs uppercase tracking-wide text-text-muted"
                >
                  <tr>
                    <th class="px-5 py-4">Rang</th>
                    <th class="px-4 py-4">Joueur</th>
                    <th class="px-4 py-4 text-center">Matchs</th>
                    <th class="px-4 py-4 text-center">V</th>
                    <th class="px-4 py-4 text-center">N</th>
                    <th class="px-4 py-4 text-center">D</th>
                    <th v-if="combat" class="px-4 py-4 text-center">Kills</th>
                    <th v-if="combat" class="px-4 py-4 text-center">Deaths</th>
                    <th v-if="rocket" class="px-4 py-4 text-center">Buts</th>
                    <th v-if="combat || rocket" class="px-4 py-4 text-center">Assists</th>
                    <th v-if="rocket" class="px-4 py-4 text-center">Arrêts</th>
                    <th v-if="combat" class="px-4 py-4 text-center">K/D</th>
                    <th class="px-5 py-4 text-right text-primary">Win rate</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-border-custom">
                  <tr
                    v-for="p in filteredPlayers"
                    :key="p.id"
                    class="transition-colors hover:bg-primary/5"
                  >
                    <td
                      class="px-5 py-4 font-black"
                      :class="p.rank === 1 ? 'text-primary' : 'text-text-secondary'"
                    >
                      {{ p.rank }}
                    </td>
                    <td class="px-4 py-4">
                      <div class="flex items-center gap-3">
                        <div
                          class="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-primary/25 bg-primary/10 font-black text-primary"
                        >
                          <img
                            v-if="p.avatarUrl"
                            :src="p.avatarUrl"
                            alt=""
                            class="size-full object-cover"
                          /><span v-else>{{ p.username.slice(0, 2).toUpperCase() }}</span>
                        </div>
                        <div>
                          <p class="font-bold">{{ p.username }}</p>
                          <p
                            class="max-w-48 truncate text-xs text-text-muted"
                            :title="p.teams.join(', ')"
                          >
                            {{ p.teams.join(', ') }}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td class="px-4 py-4 text-center">{{ p.played }}</td>
                    <td class="px-4 py-4 text-center font-semibold text-success">{{ p.wins }}</td>
                    <td class="px-4 py-4 text-center text-text-secondary">{{ p.draws }}</td>
                    <td class="px-4 py-4 text-center font-semibold text-danger">{{ p.losses }}</td>
                    <td v-if="combat" class="px-4 py-4 text-center">{{ p.kills }}</td>
                    <td v-if="combat" class="px-4 py-4 text-center">{{ p.deaths }}</td>
                    <td v-if="rocket" class="px-4 py-4 text-center">{{ p.goals }}</td>
                    <td v-if="combat || rocket" class="px-4 py-4 text-center">{{ p.assists }}</td>
                    <td v-if="rocket" class="px-4 py-4 text-center">{{ p.saves }}</td>
                    <td v-if="combat" class="px-4 py-4 text-center font-bold">
                      {{ p.kd?.toFixed(2) ?? '—' }}
                    </td>
                    <td class="px-5 py-4 text-right font-black text-primary">{{ p.winRate }} %</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <p class="text-xs leading-6 text-text-muted">
            Classement par victoires, taux de victoire, matchs joués puis pseudo. Seuls les joueurs
            dont la participation a été enregistrée sur un match joué et terminé sont comptés. Les
            forfaits sont exclus. Le ratio K/D est indéfini lorsque le nombre de morts est nul.
          </p>
        </section>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.ranking-fade-enter-active,
.ranking-fade-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}
.ranking-fade-enter-from,
.ranking-fade-leave-to {
  opacity: 0;
  transform: translateY(6px);
}
@media (prefers-reduced-motion: reduce) {
  .ranking-fade-enter-active,
  .ranking-fade-leave-active {
    transition: none;
  }
}
</style>
