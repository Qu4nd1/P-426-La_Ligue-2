<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { api, ApiError } from '@/services/api'
import { listGames } from '@/services/games'
import {
  listTournaments,
  getTournamentEntries,
  getTournamentMatches,
  type Game,
  type Tournament,
  type TournamentMatch,
  type Entry,
} from '@/services/tournaments'

const auth = useAuthStore()
const router = useRouter()
const tabs = [
  { id: 'tournaments', label: 'Tournois' },
  { id: 'entries', label: 'Inscriptions' },
  { id: 'matches', label: 'Matchs' },
  { id: 'games', label: 'Jeux' },
] as const
type Tab = (typeof tabs)[number]['id']
const tab = ref<Tab>('tournaments')
const games = ref<Game[]>([])
const tournaments = ref<Tournament[]>([])
const selected = ref<number | null>(null)
const entries = ref<Entry[]>([])
const matches = ref<TournamentMatch[]>([])
const scores = reactive<Record<number, { home: number; away: number; date: string }>>({})
const editingScore = ref<number | null>(null)
const busy = ref(false)
const loading = ref(true)
const error = ref('')
const success = ref('')
const game = reactive({ name: '', slug: '', imageUrl: '' })
const tournament = reactive({
  name: '',
  description: '',
  gameId: 0,
  maxTeams: 8,
  registrationDeadline: '',
  startsAt: '',
  endsAt: '',
})
const pending = computed(() => entries.value.filter((e) => e.status === 'pending'))
const accepted = computed(() => entries.value.filter((e) => e.status === 'accepted'))
const current = computed(() => tournaments.value.find((t) => t.id === selected.value))
const canLink = computed(
  () =>
    matches.value.length > 1 &&
    matches.value.every((m) => m.status === 'scheduled' && !m.nextMatchId),
)
const field =
  'w-full rounded-xl border border-border-custom bg-background px-4 py-3 text-sm text-text-primary outline-none transition focus:border-primary'
const primary =
  'rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-background transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40'
const secondary =
  'rounded-xl border border-border-custom bg-background-secondary px-4 py-2.5 text-sm font-semibold text-text-primary transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40'
const danger =
  'rounded-xl border border-danger/30 bg-danger/10 px-4 py-2.5 text-sm font-semibold text-danger transition hover:bg-danger/20 disabled:cursor-not-allowed disabled:opacity-40'
function localDate(value?: string | null) {
  if (!value) return ''
  const d = new Date(value)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}
function label(status?: string | null) {
  return (
    (
      {
        pending: 'En attente',
        accepted: 'Acceptée',
        refused: 'Refusée',
        open: 'Inscriptions ouvertes',
        ongoing: 'En cours',
        live: 'En cours',
        scheduled: 'À venir',
        completed: 'Terminé',
        cancelled: 'Annulé',
        draft: 'Brouillon',
      } as Record<string, string>
    )[status ?? ''] ?? 'Inconnu'
  )
}
function matchLabel(match: TournamentMatch) {
  if (match.resultType?.startsWith('forfeit')) return 'Terminé · forfait'
  if (match.status === 'scheduled' && match.replayCount) return 'À rejouer'
  return label(match.status)
}
function teamName(entry?: Entry | null) {
  return entry?.team?.name ?? (entry ? `Équipe #${entry.teamId ?? entry.id}` : 'À déterminer')
}
function ready(m: TournamentMatch) {
  return (
    m.homeEntryId != null &&
    m.awayEntryId != null &&
    m.status !== 'completed' &&
    !['cancelled', 'completed'].includes(current.value?.status ?? '')
  )
}
function message(e: unknown) {
  if (e instanceof ApiError) return Object.values(e.fieldErrors).join(' · ') || e.message
  return e instanceof Error ? e.message : 'Une erreur est survenue.'
}
async function loadSelection() {
  const id = selected.value
  if (!id) {
    entries.value = []
    matches.value = []
    return
  }
  const [e, m] = await Promise.all([getTournamentEntries(id), getTournamentMatches(id)])
  if (selected.value !== id) return
  entries.value = e
  matches.value = m
  for (const item of m)
    scores[item.id] = {
      home: item.homeScore ?? 0,
      away: item.awayScore ?? 0,
      date: localDate(item.scheduledAt),
    }
}
async function refresh() {
  const [g, t] = await Promise.all([listGames(), listTournaments()])
  games.value = g
  tournaments.value = t
  if (!t.some((item) => item.id === selected.value)) selected.value = t[0]?.id ?? null
  await loadSelection()
}
async function initialLoad() {
  loading.value = true
  error.value = ''
  try {
    await refresh()
  } catch (e) {
    error.value = message(e)
  } finally {
    loading.value = false
  }
}
async function run(action: () => Promise<unknown>, text: string) {
  if (busy.value) return
  busy.value = true
  error.value = ''
  success.value = ''
  try {
    await action()
    success.value = text
    try {
      await refresh()
    } catch (e) {
      error.value = `Action enregistrée, actualisation impossible : ${message(e)}`
    }
  } catch (e) {
    error.value = message(e)
    if (e instanceof ApiError && (e.status === 401 || e.status === 403)) await router.replace('/')
  } finally {
    busy.value = false
  }
}
async function createGame() {
  await run(async () => {
    await api('/games', {
      authenticated: true,
      method: 'POST',
      body: {
        name: game.name.trim(),
        slug: game.slug.trim(),
        ...(game.imageUrl.trim() ? { imageUrl: game.imageUrl.trim() } : {}),
      },
    })
    Object.assign(game, { name: '', slug: '', imageUrl: '' })
  }, 'Jeu ajouté.')
}
function removeGame(g: Game) {
  if (!window.confirm(`Supprimer ${g.name} ?`)) return
  void run(() => api(`/games/${g.id}`, { authenticated: true, method: 'DELETE' }), 'Jeu supprimé.')
}
async function createTournament() {
  const { registrationDeadline, startsAt, endsAt } = tournament
  if (
    new Date(registrationDeadline) > new Date(startsAt) ||
    new Date(startsAt) >= new Date(endsAt)
  ) {
    error.value = 'Vérifie l’ordre des dates : clôture, début, fin.'
    return
  }
  await run(async () => {
    const created = await api<Tournament>('/tournaments', {
      authenticated: true,
      method: 'POST',
      body: {
        ...tournament,
        name: tournament.name.trim(),
        status: 'open',
        registrationDeadline: new Date(registrationDeadline).toISOString(),
        startsAt: new Date(startsAt).toISOString(),
        endsAt: new Date(endsAt).toISOString(),
      },
    })
    selected.value = created.id
    Object.assign(tournament, {
      name: '',
      description: '',
      gameId: 0,
      maxTeams: 8,
      registrationDeadline: '',
      startsAt: '',
      endsAt: '',
    })
  }, 'Tournoi créé. Les inscriptions sont ouvertes.')
}
function removeTournament(t: Tournament) {
  if (
    !window.confirm(
      `Supprimer définitivement ${t.name} ? Ses inscriptions, matchs, pronostics et statistiques seront également supprimés. Cette action est irréversible.`,
    )
  )
    return
  void run(
    () => api(`/tournaments/${t.id}`, { authenticated: true, method: 'DELETE' }),
    'Tournoi supprimé.',
  )
}
function canCorrect(m: TournamentMatch) {
  return (
    m.status === 'completed' &&
    (!m.resultType || m.resultType === 'played') &&
    current.value?.status !== 'cancelled' &&
    m.homeEntryId != null &&
    m.awayEntryId != null
  )
}
function cancelCorrection(m: TournamentMatch) {
  const s = scores[m.id]
  if (s) {
    s.home = m.homeScore ?? 0
    s.away = m.awayScore ?? 0
  }
  editingScore.value = null
}
function correctScore(m: TournamentMatch) {
  const s = scores[m.id]
  if (!s || !selected.value || !canCorrect(m)) return
  if (
    !Number.isInteger(s.home) ||
    !Number.isInteger(s.away) ||
    s.home < 0 ||
    s.away < 0 ||
    s.home === s.away
  ) {
    error.value = 'Saisis deux scores entiers positifs ou nuls, avec un vainqueur.'
    return
  }
  const changedWinner = (m.homeScore ?? 0) > (m.awayScore ?? 0) !== s.home > s.away
  const warning =
    changedWinner && m.nextMatchId
      ? ' Le participant du match suivant sera remplacé si ce match n’a pas commencé, et ses pronostics seront supprimés.'
      : ''
  if (
    !window.confirm(
      `Corriger le score à ${s.home} – ${s.away} ? Les classements et points de pronostics seront recalculés.${warning}`,
    )
  )
    return
  void run(
    () =>
      api(`/tournaments/${selected.value}/matches/${m.id}`, {
        authenticated: true,
        method: 'PATCH',
        body: { action: 'correct_score', homeScore: s.home, awayScore: s.away },
      }),
    'Score corrigé. Classements et pronostics actualisés.',
  )
}
function review(entry: Entry, status: 'accepted' | 'refused') {
  if (
    !selected.value ||
    !window.confirm(`${status === 'accepted' ? 'Accepter' : 'Refuser'} ${teamName(entry)} ?`)
  )
    return
  void run(
    () =>
      api(`/tournaments/${selected.value}/entries/${entry.id}`, {
        authenticated: true,
        method: 'PATCH',
        body: { status },
      }),
    status === 'accepted' ? 'Inscription acceptée.' : 'Inscription refusée.',
  )
}
function bracket(link = false) {
  if (
    !selected.value ||
    !window.confirm(
      link
        ? 'Relier les matchs existants ? Les participants provisoires des tours suivants et leurs pronostics seront supprimés.'
        : 'Générer le bracket et fermer les inscriptions ?',
    )
  )
    return
  void run(
    () =>
      api(`/tournaments/${selected.value}/bracket${link ? '/link' : ''}`, {
        authenticated: true,
        method: 'POST',
      }),
    link ? 'Bracket relié.' : 'Bracket généré.',
  )
}
function updateMatch(
  m: TournamentMatch,
  action: 'live' | 'complete' | 'forfeit_home' | 'forfeit_away' | 'replay' | 'date',
) {
  const s = scores[m.id]
  if (!s || !selected.value) return
  let body: Record<string, unknown>
  if (action === 'date') {
    if (!s.date) {
      error.value = 'Choisis une date.'
      return
    }
    body = { scheduledAt: new Date(s.date).toISOString() }
  } else if (action === 'live' || action === 'complete') {
    if (!Number.isInteger(s.home) || !Number.isInteger(s.away) || s.home < 0 || s.away < 0) {
      error.value = 'Saisis deux scores entiers positifs ou nuls.'
      return
    }
    if (action === 'complete' && s.home === s.away) {
      error.value = 'Un vainqueur est obligatoire.'
      return
    }
    if (
      action === 'complete' &&
      !window.confirm(
        `Confirmer la victoire de ${teamName(s.home > s.away ? m.homeEntry : m.awayEntry)} ? Le résultat sera définitif.`,
      )
    )
      return
    body = {
      homeScore: s.home,
      awayScore: s.away,
      status: action === 'complete' ? 'completed' : 'ongoing',
    }
  } else {
    const question =
      action === 'replay'
        ? 'Annuler le résultat provisoire et faire rejouer les deux équipes ?'
        : `Déclarer ${teamName(action === 'forfeit_home' ? m.homeEntry : m.awayEntry)} forfait ? Son adversaire sera qualifié.`
    if (!window.confirm(question)) return
    body = { action }
  }
  void run(
    () =>
      api(`/tournaments/${selected.value}/matches/${m.id}`, {
        authenticated: true,
        method: 'PATCH',
        body,
      }),
    action === 'replay'
      ? 'Match remis à zéro, date à reprogrammer.'
      : action === 'date'
        ? 'Date enregistrée.'
        : action === 'live'
          ? 'Score en direct actualisé.'
          : 'Vainqueur confirmé.',
  )
}
watch(
  () => auth.isAdmin,
  (admin) => {
    if (!admin) void router.replace('/')
  },
)
watch(selected, async () => {
  if (busy.value || loading.value) return
  loading.value = true
  error.value = ''
  success.value = ''
  try {
    await loadSelection()
  } catch (e) {
    entries.value = []
    matches.value = []
    error.value = message(e)
  } finally {
    loading.value = false
  }
})
onMounted(initialLoad)
function openEntries(id: number) {
  selected.value = id
  tab.value = 'entries'
}
</script>

<template>
  <main
    v-if="auth.isAdmin"
    class="relative min-h-screen bg-background px-5 py-10 text-text-primary sm:px-8"
  >
    <div
      class="pointer-events-none absolute right-0 top-0 size-72 rounded-full bg-primary/10 blur-[110px]"
    ></div>
    <div class="relative mx-auto max-w-7xl">
      <div class="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p class="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-primary">
            La Ligue / Administration
          </p>
          <h1 class="text-4xl font-black tracking-tight sm:text-5xl">Espace admin</h1>
          <p class="mt-3 text-text-secondary">
            Gère les compétitions, les inscriptions et les résultats en direct.
          </p>
        </div>
        <button :class="secondary" :disabled="busy || loading" @click="initialLoad">
          Actualiser
        </button>
      </div>
      <div class="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div
          v-for="stat in [
            { name: 'Tournois', value: tournaments.length },
            { name: 'Jeux', value: games.length },
            { name: 'Demandes en attente', value: pending.length },
            {
              name: 'Matchs en cours',
              value: matches.filter((m) => ['live', 'ongoing'].includes(m.status)).length,
            },
          ]"
          :key="stat.name"
          class="rounded-2xl border border-border-custom bg-surface p-5 transition hover:border-primary/50"
        >
          <p class="text-xs text-text-secondary">{{ stat.name }}</p>
          <p class="mt-2 text-3xl font-black text-primary">{{ stat.value }}</p>
        </div>
      </div>
      <nav
        class="mb-6 flex flex-wrap gap-2 rounded-2xl border border-border-custom bg-surface p-2"
        aria-label="Sections administrateur"
      >
        <button
          v-for="item in tabs"
          :key="item.id"
          :aria-pressed="tab === item.id"
          :disabled="busy"
          @click="tab = item.id"
          class="flex-1 rounded-xl px-4 py-3 text-sm font-semibold transition"
          :class="
            tab === item.id
              ? 'bg-primary/15 text-primary'
              : 'text-text-secondary hover:bg-background-secondary hover:text-text-primary'
          "
        >
          {{ item.label
          }}<span
            v-if="item.id === 'entries' && pending.length"
            class="ml-2 rounded-full bg-primary/20 px-2 py-1 text-xs"
            >{{ pending.length }}</span
          >
        </button>
      </nav>
      <p
        v-if="error"
        role="alert"
        class="mb-5 rounded-xl border border-danger/30 bg-danger/10 p-4 text-sm text-danger"
      >
        {{ error }}
      </p>
      <p
        v-if="success"
        role="status"
        class="mb-5 rounded-xl border border-success/30 bg-success/10 p-4 text-sm text-success"
      >
        {{ success }}
      </p>
      <div
        v-if="loading"
        class="h-64 animate-pulse rounded-3xl border border-border-custom bg-surface"
      ></div>
      <template v-else>
        <div
          v-if="tab === 'entries' || tab === 'matches'"
          class="mb-6 rounded-2xl border border-border-custom bg-surface p-5"
        >
          <label for="admin-tournament" class="mb-2 block text-sm font-semibold"
            >Tournoi à gérer</label
          >
          <select id="admin-tournament" v-model.number="selected" :class="field" :disabled="busy">
            <option :value="null" disabled>Sélectionne un tournoi</option>
            <option v-for="t in tournaments" :key="t.id" :value="t.id">
              {{ t.name }} — {{ label(t.status) }}
            </option>
          </select>
          <p v-if="current" class="mt-3 text-xs text-text-muted">
            {{ accepted.length }} / {{ current.maxTeams }} équipes acceptées ·
            {{ pending.length }} en attente
            <RouterLink :to="`/tournaments/${current.id}`" class="ml-2 text-primary hover:underline"
              >Voir le tournoi →</RouterLink
            >
          </p>
        </div>
        <Transition name="admin-fade" mode="out-in">
          <section v-if="tab === 'tournaments'" key="tournaments" class="grid gap-5 lg:grid-cols-2">
            <form
              @submit.prevent="createTournament"
              class="space-y-4 rounded-3xl border border-border-custom bg-surface p-6 sm:p-8"
            >
              <h2 class="text-xl font-bold">Créer un tournoi</h2>
              <label class="block space-y-2 text-sm font-medium"
                ><span>Nom du tournoi</span
                ><input
                  v-model="tournament.name"
                  :class="field"
                  required
                  minlength="3"
                  maxlength="100"
                  placeholder="Ex. La Ligue Championship"
              /></label>
              <label class="block space-y-2 text-sm font-medium"
                ><span>Jeu</span
                ><select v-model.number="tournament.gameId" :class="field" required>
                  <option :value="0" disabled>Choisir un jeu</option>
                  <option v-for="g in games" :key="g.id" :value="g.id">{{ g.name }}</option>
                </select></label
              >
              <label class="block space-y-2 text-sm font-medium"
                ><span>Description</span
                ><textarea v-model="tournament.description" :class="field" rows="3" />
              </label>
              <label class="block space-y-2 text-sm font-medium"
                ><span>Nombre maximal d'équipes</span
                ><select v-model.number="tournament.maxTeams" required :class="field">
                  <option v-for="n in [4, 8, 16, 32]" :key="n" :value="n">{{ n }} équipes</option>
                </select></label
              >
              <label class="block space-y-2 text-sm font-medium"
                ><span>Clôture des inscriptions</span
                ><input
                  v-model="tournament.registrationDeadline"
                  type="datetime-local"
                  required
                  :class="field"
              /></label>
              <label class="block space-y-2 text-sm font-medium"
                ><span>Début</span
                ><input v-model="tournament.startsAt" type="datetime-local" required :class="field"
              /></label>
              <label class="block space-y-2 text-sm font-medium"
                ><span>Fin</span
                ><input v-model="tournament.endsAt" type="datetime-local" required :class="field"
              /></label>
              <button :class="primary" :disabled="busy || !tournament.gameId" type="submit">
                Créer et ouvrir les inscriptions
              </button>
            </form>
            <div class="rounded-3xl border border-border-custom bg-surface p-6 sm:p-8">
              <h2 class="mb-5 text-xl font-bold">Tournois existants</h2>
              <p v-if="!tournaments.length" class="text-text-muted">Aucun tournoi.</p>
              <div
                v-for="t in tournaments"
                :key="t.id"
                class="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-custom bg-background-secondary p-4"
              >
                <div>
                  <p class="font-bold">{{ t.name }}</p>
                  <p class="mt-1 text-xs text-text-secondary">
                    {{ t.game?.name }} · {{ label(t.status) }}
                  </p>
                </div>
                <button :class="secondary" @click="openEntries(t.id)">Gérer</button>
              </div>
            </div>
          </section>
          <section
            v-else-if="tab === 'entries'"
            key="entries"
            class="rounded-3xl border border-border-custom bg-surface p-6 sm:p-8"
          >
            <h2 class="text-xl font-bold">Demandes d'inscription</h2>
            <p class="mb-6 mt-2 text-sm text-text-secondary">
              Seules les équipes acceptées participent au bracket.
            </p>
            <p
              v-if="!entries.length"
              class="rounded-xl border border-dashed border-border-custom p-6 text-text-muted"
            >
              Aucune inscription pour ce tournoi.
            </p>
            <div
              v-for="e in entries"
              :key="e.id"
              class="mb-3 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-custom bg-background-secondary p-4 transition hover:border-primary/40"
            >
              <div>
                <p class="font-bold">{{ teamName(e) }}</p>
                <p
                  class="mt-1 text-xs font-semibold"
                  :class="
                    e.status === 'accepted'
                      ? 'text-success'
                      : e.status === 'refused'
                        ? 'text-danger'
                        : 'text-warning'
                  "
                >
                  {{ label(e.status) }}
                </p>
              </div>
              <div
                v-if="e.status === 'pending' && current?.status === 'open'"
                class="flex flex-wrap gap-2"
              >
                <button
                  :class="primary"
                  :disabled="busy || accepted.length >= (current?.maxTeams ?? 0)"
                  @click="review(e, 'accepted')"
                >
                  Accepter</button
                ><button :class="danger" :disabled="busy" @click="review(e, 'refused')">
                  Refuser
                </button>
              </div>
            </div>
            <div
              v-if="current?.status === 'open' && !matches.length"
              class="mt-6 border-t border-border-custom pt-5"
            >
              <p class="mb-3 text-sm text-text-secondary">
                Après validation des demandes, génère les matchs à élimination directe.
              </p>
              <button
                :class="primary"
                :disabled="busy || pending.length > 0 || accepted.length < 2"
                @click="bracket()"
              >
                Générer le bracket
              </button>
            </div>
          </section>
          <section v-else-if="tab === 'matches'" key="matches" class="space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 class="text-xl font-bold">Gestion des matchs</h2>
                <p class="mt-2 text-sm text-text-secondary">
                  Le score enregistré est visible dans le bracket public. La confirmation qualifie
                  le vainqueur.
                </p>
              </div>
              <button v-if="canLink" :class="secondary" :disabled="busy" @click="bracket(true)">
                Relier le bracket existant
              </button>
            </div>
            <p
              v-if="!matches.length"
              class="rounded-2xl border border-border-custom bg-surface p-6 text-text-muted"
            >
              Aucun match. Valide les inscriptions puis génère le bracket.
            </p>
            <article
              v-for="m in matches"
              :key="m.id"
              class="rounded-3xl border border-border-custom bg-surface p-5 sm:p-7"
            >
              <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
                <p class="text-xs font-bold uppercase tracking-widest text-primary">
                  Tour {{ m.roundNumber }} · Match #{{ m.id }}
                </p>
                <span
                  class="rounded-full border border-border-custom px-3 py-1 text-xs"
                  :class="m.status === 'completed' ? 'text-success' : 'text-text-secondary'"
                  >{{ matchLabel(m) }}</span
                >
              </div>
              <div v-if="scores[m.id]" class="space-y-5">
                <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
                  <label class="space-y-2"
                    ><span class="block font-semibold">{{ teamName(m.homeEntry) }}</span
                    ><input
                      v-model.number="scores[m.id]!.home"
                      type="number"
                      min="0"
                      step="1"
                      :aria-label="`Score ${teamName(m.homeEntry)}`"
                      :disabled="busy || !ready(m)"
                      class="w-20 rounded-xl border border-border-custom bg-background p-3 text-center text-xl font-bold outline-none focus:border-primary" /></label
                  ><span class="text-text-muted">VS</span
                  ><label class="space-y-2"
                    ><span class="block font-semibold">{{ teamName(m.awayEntry) }}</span
                    ><input
                      v-model.number="scores[m.id]!.away"
                      type="number"
                      min="0"
                      step="1"
                      :aria-label="`Score ${teamName(m.awayEntry)}`"
                      :disabled="busy || !ready(m)"
                      class="w-20 rounded-xl border border-border-custom bg-background p-3 text-center text-xl font-bold outline-none focus:border-primary"
                  /></label>
                </div>
                <p
                  v-if="m.status === 'completed'"
                  class="text-center text-sm font-semibold text-success"
                >
                  Vainqueur :
                  {{
                    teamName((m.homeScore ?? 0) > (m.awayScore ?? 0) ? m.homeEntry : m.awayEntry)
                  }}
                </p>
                <template v-else
                  ><div class="flex flex-wrap justify-center gap-2">
                    <button
                      :class="secondary"
                      :disabled="busy || !ready(m)"
                      @click="updateMatch(m, 'live')"
                    >
                      Enregistrer le score live</button
                    ><button
                      :class="primary"
                      :disabled="busy || !ready(m)"
                      @click="updateMatch(m, 'complete')"
                    >
                      Confirmer le vainqueur
                    </button>
                  </div>
                  <div
                    class="flex flex-wrap justify-center gap-2 border-t border-border-custom pt-4"
                  >
                    <button
                      :class="danger"
                      :disabled="busy || !ready(m)"
                      @click="updateMatch(m, 'forfeit_home')"
                    >
                      Forfait domicile</button
                    ><button
                      :class="danger"
                      :disabled="busy || !ready(m)"
                      @click="updateMatch(m, 'forfeit_away')"
                    >
                      Forfait extérieur</button
                    ><button
                      :class="secondary"
                      :disabled="busy || !ready(m)"
                      @click="updateMatch(m, 'replay')"
                    >
                      Match à rejouer
                    </button>
                  </div>
                  <div class="flex flex-wrap items-end gap-2">
                    <label class="min-w-0 flex-1 text-xs text-text-secondary"
                      >Date du match<input
                        v-model="scores[m.id]!.date"
                        :class="field + ' mt-2'"
                        type="datetime-local" /></label
                    ><button
                      :class="secondary"
                      :disabled="busy || !scores[m.id]!.date"
                      @click="updateMatch(m, 'date')"
                    >
                      Reprogrammer
                    </button>
                  </div></template
                >
              </div>
            </article>
          </section>
          <section v-else key="games" class="grid gap-5 lg:grid-cols-2">
            <form
              @submit.prevent="createGame"
              class="space-y-4 rounded-3xl border border-border-custom bg-surface p-6 sm:p-8"
            >
              <h2 class="text-xl font-bold">Ajouter un jeu</h2>
              <label class="block space-y-2 text-sm font-medium"
                ><span>Nom</span
                ><input
                  v-model="game.name"
                  :class="field"
                  required
                  minlength="3"
                  maxlength="100"
                  placeholder="Valorant" /></label
              ><label class="block space-y-2 text-sm font-medium"
                ><span>Slug</span
                ><input
                  v-model="game.slug"
                  :class="field"
                  required
                  minlength="3"
                  maxlength="100"
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  placeholder="valorant" /></label
              ><label class="block space-y-2 text-sm font-medium"
                ><span>URL de l'image (facultatif)</span
                ><input v-model="game.imageUrl" type="url" :class="field" maxlength="500" /></label
              ><button type="submit" :class="primary" :disabled="busy">Ajouter le jeu</button>
            </form>
            <div class="rounded-3xl border border-border-custom bg-surface p-6 sm:p-8">
              <h2 class="mb-5 text-xl font-bold">Catalogue de jeux</h2>
              <p v-if="!games.length" class="text-text-muted">Aucun jeu.</p>
              <div
                v-for="g in games"
                :key="g.id"
                class="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-custom bg-background-secondary p-4"
              >
                <div class="flex items-center gap-3">
                  <img
                    v-if="g.imageUrl"
                    :src="g.imageUrl"
                    alt=""
                    class="size-11 rounded-lg object-cover"
                  />
                  <div>
                    <p class="font-semibold">{{ g.name }}</p>
                    <p class="text-xs text-text-muted">{{ g.slug }}</p>
                  </div>
                </div>
                <button
                  :class="danger"
                  :disabled="
                    busy || tournaments.some((t) => t.gameId === g.id || t.game?.id === g.id)
                  "
                  @click="removeGame(g)"
                >
                  Supprimer
                </button>
              </div>
              <p class="mt-4 text-xs text-text-muted">
                Un jeu associé à un tournoi ne peut pas être supprimé.
              </p>
            </div>
          </section>
        </Transition>
      </template>
    </div>
  </main>
</template>

<style scoped>
.admin-fade-enter-active,
.admin-fade-leave-active {
  transition:
    opacity 0.18s ease,
    transform 0.18s ease;
}
.admin-fade-enter-from,
.admin-fade-leave-to {
  opacity: 0;
  transform: translateY(5px);
}
@media (prefers-reduced-motion: reduce) {
  .admin-fade-enter-active,
  .admin-fade-leave-active {
    transition: none;
  }
}
</style>
