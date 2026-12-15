<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import type { Entry, TournamentMatch } from '@/services/tournaments'
import { isPredictionOpen, type Prediction } from '@/services/predictions'

const props = defineProps<{
  matches: TournamentMatch[]
  entries?: Entry[]
  /** Pronostics de l'utilisateur connecté, indexés par id de match */
  predictions?: Map<number, Prediction>
  /** Affiche les équipes comme cliquables pour pronostiquer */
  canPredict?: boolean
  /** Match dont le pronostic est en cours d'envoi */
  pendingMatchId?: number | null
}>()

const emit = defineEmits<{
  predict: [match: TournamentMatch, entryId: number]
}>()

// Pronostic de l'utilisateur sur ce match, s'il en a fait un.
function predictionFor(match: TournamentMatch): Prediction | undefined {
  return props.predictions?.get(match.id)
}

// Équipes cliquables : connecté, match ouvert, et aucun envoi déjà en cours sur ce match.
function canPick(match: TournamentMatch): boolean {
  return Boolean(props.canPredict) && props.pendingMatchId !== match.id && isPredictionOpen(match)
}

// L'équipe de ce côté est-elle celle que l'utilisateur a pronostiquée ?
function isPicked(match: TournamentMatch, side: Side): boolean {
  const id = entryId(match, side)
  return id != null && predictionFor(match)?.predictedWinnerEntryId === id
}

// Le parent enregistre le pronostic ; recliquer sur l'équipe déjà choisie ne fait rien.
function pick(match: TournamentMatch, side: Side) {
  const id = entryId(match, side)
  if (id == null || !canPick(match) || isPicked(match, side)) return
  emit('predict', match, id)
}

// Badge de l'en-tête : « Prono ✓ » en attente du résultat, puis les points gagnés.
function pointsLabel(match: TournamentMatch): string | null {
  const prediction = predictionFor(match)
  if (!prediction) return null
  if (prediction.pointsEarned == null) return 'Prono ✓'
  return prediction.pointsEarned > 0 ? `+${prediction.pointsEarned} pts` : '0 pt'
}

const cardWidth = 256
const cardHeight = 124
const columnGap = 108
const firstPitch = 164
const topMargin = 36

const hoveredId = ref<number | null>(null)

// Les changements sont détectés à chaque rafraîchissement des matchs.
const changedIds = ref<number[]>([])
const flyingTeams = ref<FlyingTeam[]>([])
const lastMatches = ref(new Map<number, TournamentMatch>())
let initialized = false
let resetTimer: ReturnType<typeof setTimeout> | undefined

type Side = 'home' | 'away'
interface FlyingTeam {
  key: string
  label: string
  sourceX: number
  sourceY: number
  deltaX: number
  deltaY: number
  targetId: number
  targetSide: Side
}

function entryId(match: TournamentMatch, side: Side): number | null {
  return (side === 'home'
    ? match.homeEntryId ?? match.homeEntry?.id
    : match.awayEntryId ?? match.awayEntry?.id) ?? null
}
function winnerId(match: TournamentMatch): number | null {
  if (match.status !== 'completed' || match.homeScore == null ||
      match.awayScore == null || match.homeScore === match.awayScore) return null
  return entryId(match, match.homeScore > match.awayScore ? 'home' : 'away')
}
function cardPosition(id: number): {x: number; y: number} | null {
  for (const column of columns.value) {
    const card = column.cards.find(c => c.match.id === id)
    if (card) return { x: column.index * (cardWidth + columnGap), y: card.top + 28 }
  }
  return null
}
function isArriving(id: number, side: Side): boolean {
  return flyingTeams.value.some(t => t.targetId === id && t.targetSide === side)
}

watch(() => props.matches, (now) => {
  if (!initialized) {
    if (now.length > 0) {
      lastMatches.value = new Map(now.map(m => [m.id, { ...m }]))
      initialized = true
    }
    return // Ne pas réanimer les matchs déjà terminés au premier chargement.
  }
  const previous = lastMatches.value
  const changes: number[] = []
  const flights: FlyingTeam[] = []

  for (const match of now) {
    const old = previous.get(match.id)
    if (old && (old.status !== match.status || old.homeScore !== match.homeScore ||
      old.awayScore !== match.awayScore || entryId(old, 'home') !== entryId(match, 'home') ||
      entryId(old, 'away') !== entryId(match, 'away'))) changes.push(match.id)

    const winner = winnerId(match)
    if (winner == null || match.nextMatchId == null) continue
    const slot = match.nextMatchSlot
    if (slot !== 'home' && slot !== 'away') continue
    const destination = now.find(m => m.id === match.nextMatchId)
    if (!destination || entryId(destination, slot) !== winner) continue
    // L'équipe doit être nouvellement arrivée en finale.
    const oldDestination = previous.get(destination.id)
    if (!oldDestination || entryId(oldDestination, slot) === winner) continue
    const sourcePosition = cardPosition(match.id)
    const destPosition = cardPosition(destination.id)
    if (!sourcePosition || !destPosition) continue
    const winningSide: Side = match.homeScore! > match.awayScore! ? 'home' : 'away'
    const sourceX = sourcePosition.x + cardWidth - 45
    const sourceY = sourcePosition.y + (winningSide === 'home' ? 52 : 100)
    const destX = destPosition.x + 18
    const destY = destPosition.y + (slot === 'home' ? 52 : 100)
    flights.push({
      key: `${match.id}-${destination.id}-${winner}`,
      label: labelFor(winningSide === 'home' ? match.homeEntry : match.awayEntry, winner),
      sourceX, sourceY,
      deltaX: destX - sourceX,
      deltaY: destY - sourceY,
      targetId: destination.id, targetSide: slot,
    })
  }

  lastMatches.value = new Map(now.map(m => [m.id, { ...m }]))
  changedIds.value = changes
  flyingTeams.value = reducedMotion ? [] : flights
  if (resetTimer) clearTimeout(resetTimer)
  resetTimer = setTimeout(() => {
    changedIds.value = []
    flyingTeams.value = []
  }, 1650)
}, { immediate: true })

onUnmounted(() => { if (resetTimer) clearTimeout(resetTimer) })

const reducedMotion = typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

const allMatches = computed(() =>
  [...props.matches].filter(m => Number.isInteger(m.roundNumber) && m.roundNumber > 0)
)

const roundNumbers = computed(() =>
  [...new Set(allMatches.value.map(m => m.roundNumber))].sort((a, b) => a - b)
)

const columns = computed(() => {
  const groups = roundNumbers.value.map(round => ({
    round,
    matches: allMatches.value
      .filter(m => m.roundNumber === round)
      .sort((a, b) => a.id - b.id),
  }))
  // La colonne la plus remplie définit la hauteur minimale du diagramme.
  const largest = Math.max(1, ...groups.map(g => g.matches.length))
  return groups.map((group, index) => ({
    ...group,
    index,
    cards: group.matches.map((match, position) => {
      const slots = 2 ** index
      const center = topMargin + (position * slots + (slots - 1) / 2) * firstPitch + cardHeight / 2
      return { match, position, top: center - cardHeight / 2, center }
    }),
    largest,
  }))
})

const canvasWidth = computed(() =>
  columns.value.length * cardWidth + Math.max(0, columns.value.length - 1) * columnGap
)
const canvasHeight = computed(() => {
  const lastBottom = Math.max(
    ...columns.value.flatMap(c => c.cards.map(card => card.top + cardHeight)),
    topMargin + cardHeight
  )
  return Math.max(topMargin + cardHeight + 36, lastBottom + 36)
})

type Edge = {
  key: string
  d: string
  active: boolean
  sourceId: number
}
const edges = computed<Edge[]>(() => {
  const result: Edge[] = []
  // Ces raccords sont dessinés selon l'ordre des matchs de chaque round.
  // Sans identifiant de "nextMatch" en BDD, ils représentent un placement visuel.
  for (let i = 0; i < columns.value.length - 1; i++) {
    const from = columns.value[i]!
    const to = columns.value[i + 1]!
    for (const source of from.cards) {
      const destination = source.match.nextMatchId != null
        ? to.cards.find(card => card.match.id === source.match.nextMatchId)
        : undefined
      if (!destination) continue
      const sx = i * (cardWidth + columnGap) + cardWidth
      const dx = (i + 1) * (cardWidth + columnGap)
      const mx = sx + columnGap / 2
      const winner = winnerEntry(source.match)
      const slot = source.match.nextMatchSlot
      const linked = Boolean(winner && (slot === 'home' || slot === 'away') &&
        entryId(destination.match, slot) === winner.id)
      result.push({
        key: `${source.match.id}-${destination.match.id}`,
        d: `M ${sx} ${source.center + 28} H ${mx} V ${destination.center + 28} H ${dx}`,
        sourceId: source.match.id,
        active: linked,
      })
    }
  }
  return result
})

function teamFor(entry: Entry | null | undefined, entryId?: number | null): Entry | undefined {
  if (entry?.team) return entry
  if (entryId != null) return props.entries?.find(e => e.id === entryId) ?? entry ?? undefined
  return entry ?? undefined
}

function labelFor(entry: Entry | null | undefined, entryId?: number | null): string {
  const matched = teamFor(entry, entryId)
  return matched?.team?.name ?? 'À déterminer'
}

function winnerEntry(match: TournamentMatch): Entry | undefined {
  if (match.status !== 'completed' || match.homeScore == null || match.awayScore == null ||
    match.homeScore === match.awayScore) return undefined

  return match.homeScore > match.awayScore
    ? teamFor(match.homeEntry, match.homeEntryId)
    : teamFor(match.awayEntry, match.awayEntryId)
}

function isWinner(match: TournamentMatch, side: 'home' | 'away') {
  if (match.status !== 'completed' || match.homeScore == null || match.awayScore == null) return false
  return side === 'home' ? match.homeScore > match.awayScore : match.awayScore > match.homeScore
}

function formatRound(number: number, index: number, total: number): string {
  if (index === total - 1) return 'Finale'
  if (index === total - 2) return 'Demi-finales'
  if (index === total - 3) return 'Quarts de finale'
  return `Tour ${number}`
}
</script>

<template>
  <section class="rounded-3xl border border-border-custom bg-[#101017] p-4 sm:p-6">
    <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div>
        <p class="text-xs font-bold tracking-[0.18em] text-primary uppercase">Tableau du tournoi</p>
        <h2 class="mt-2 text-xl font-bold text-text-primary">Bracket éliminatoire</h2>
      </div>
      <div class="flex items-center gap-2 text-xs text-text-muted">
        <span class="size-2 rounded-full bg-primary"></span>
        Violet : progression confirmée
      </div>
    </div>

    <div v-if="!columns.length" class="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-border-custom bg-surface/40 px-5 text-center">
      <svg viewBox="0 0 48 48" class="mb-4 size-12 fill-none stroke-primary/70" stroke-width="1.5" aria-hidden="true">
        <rect x="3" y="5" width="16" height="13" rx="3" />
        <rect x="3" y="30" width="16" height="13" rx="3" />
        <rect x="30" y="17" width="15" height="13" rx="3" />
        <path d="M19 11.5h6v12h5M19 36.5h6v-13" />
      </svg>
      <p class="font-semibold text-text-primary">Le bracket n'est pas encore disponible.</p>
      <p class="mt-2 max-w-md text-sm text-text-secondary">Les matchs apparaîtront ici lorsqu'ils auront été créés dans l'API.</p>
    </div>

    <div v-else class="overflow-x-auto pb-4 [scrollbar-color:#52466f_#171722] [scrollbar-width:thin]" tabindex="0" aria-label="Défiler horizontalement pour voir les tours">
      <div class="relative" :style="{ width: `${canvasWidth}px`, height: `${canvasHeight + 28}px` }">
        <div v-for="column in columns" :key="column.round"
          class="absolute top-0 text-center text-[11px] font-bold tracking-[0.16em] text-text-muted uppercase"
          :style="{ left: `${column.index * (cardWidth + columnGap)}px`, width: `${cardWidth}px` }">
          {{ formatRound(column.round, column.index, columns.length) }}
        </div>

        <!-- Connecteurs SVG interactifs, tracés derrière les cartes -->
        <svg aria-hidden="true" class="pointer-events-none absolute inset-0 overflow-visible"
          :width="canvasWidth" :height="canvasHeight + 28" :viewBox="`0 0 ${canvasWidth} ${canvasHeight + 28}`">
          <g fill="none" stroke-linecap="round" stroke-linejoin="round">
            <path v-for="edge in edges" :key="`base-${edge.key}`" :d="edge.d"
              stroke="#353145" stroke-width="2" />
            <path v-for="edge in edges.filter(edge => edge.active)" :key="`active-${edge.key}`"
              :d="edge.d" stroke="#9683EC" stroke-width="2.5"
              :class="{ 'bracket-flow': !reducedMotion }" />
            <circle v-for="edge in edges.filter(edge => edge.active && !reducedMotion)"
              :key="`particle-${edge.key}`" r="4" fill="#D3C8FF" class="bracket-particle">
              <animateMotion :path="edge.d" dur="2.8s" repeatCount="indefinite" />
            </circle>
            <path v-for="edge in edges.filter(edge => edge.sourceId === hoveredId)" :key="`hover-${edge.key}`"
              :d="edge.d" stroke="#C3B8FF" stroke-width="3" opacity="0.7" />
          </g>
        </svg>

        <template v-for="column in columns" :key="`cards-${column.round}`">
          <article v-for="card in column.cards" :key="card.match.id"
            class="absolute overflow-hidden rounded-xl border border-border-custom bg-[#1B1B27] shadow-[0_12px_26px_#00000035] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/65 hover:shadow-[0_12px_30px_#9683EC15]"
            :class="{ 'bracket-updated': changedIds.includes(card.match.id) && !reducedMotion }"
            :style="{
              left: `${column.index * (cardWidth + columnGap)}px`,
              top: `${card.top + 28}px`,
              width: `${cardWidth}px`,
              height: `${cardHeight}px`,
            }"
            @mouseenter="hoveredId = card.match.id"
            @mouseleave="hoveredId = null">
            <div class="flex h-7 items-center justify-between border-b border-border-custom/70 px-3 text-[10px] text-text-muted">
              <span class="flex items-center gap-2">
                Match #{{ card.match.id }}
                <!-- Badge du pronostic : vert si des points ont été gagnés -->
                <span v-if="pointsLabel(card.match)" class="rounded-full px-1.5 py-px font-bold"
                  :class="predictionFor(card.match)?.pointsEarned
                    ? 'bg-success/15 text-success'
                    : 'bg-primary/15 text-primary'">
                  {{ pointsLabel(card.match) }}
                </span>
              </span>
              <span :class="card.match.status === 'completed' ? 'text-success' : 'text-text-muted'">
                {{ card.match.resultType?.startsWith('forfeit') ? 'Forfait' : card.match.status === 'completed' ? 'Terminé' : ['live', 'ongoing'].includes(card.match.status) ? 'En cours' : card.match.status === 'scheduled' && card.match.replayCount ? 'À rejouer' : 'À venir' }}
              </span>
            </div>
            <!-- Ligne d'équipe = bouton : un clic pronostique cette équipe gagnante.
                 Désactivé (non cliquable) quand le match n'accepte plus de pronostic. -->
            <button type="button" :disabled="!canPick(card.match)"
              :title="canPick(card.match) ? 'Pronostiquer cette équipe gagnante' : undefined"
              :aria-pressed="isPicked(card.match, 'home')"
              class="flex h-[48px] w-full items-center justify-between gap-2 border-b border-border-custom/50 px-3 text-left transition enabled:cursor-pointer enabled:hover:bg-primary/8"
              :class="[isWinner(card.match, 'home') ? 'bg-primary/12' : '', isArriving(card.match.id, 'home') ? 'opacity-15' : '']"
              @click="pick(card.match, 'home')">
              <div class="flex min-w-0 items-center gap-2">
                <span class="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-[10px] font-bold text-primary">
                  {{ (teamFor(card.match.homeEntry, card.match.homeEntryId)?.team?.tag || '•').slice(0, 2).toUpperCase() }}
                </span>
                <span class="truncate text-xs font-semibold"
                  :class="isWinner(card.match, 'home') ? 'text-primary-hover' : 'text-text-primary'">
                  {{ labelFor(card.match.homeEntry, card.match.homeEntryId) }}
                </span>
              </div>
              <span class="flex shrink-0 items-center gap-2">
                <!-- Repère de l'équipe choisie par l'utilisateur -->
                <span v-if="isPicked(card.match, 'home')" title="Mon pronostic"
                  class="rounded-md border border-primary/60 px-1 text-[9px] font-bold tracking-wide text-primary uppercase">Mon prono</span>
                <span class="text-sm font-bold tabular-nums"
                  :class="isWinner(card.match, 'home') ? 'text-primary' : 'text-text-secondary'">
                  {{ card.match.homeScore ?? '–' }}
                </span>
              </span>
            </button>
            <button type="button" :disabled="!canPick(card.match)"
              :title="canPick(card.match) ? 'Pronostiquer cette équipe gagnante' : undefined"
              :aria-pressed="isPicked(card.match, 'away')"
              class="flex h-[48px] w-full items-center justify-between gap-2 px-3 text-left transition enabled:cursor-pointer enabled:hover:bg-primary/8"
              :class="[isWinner(card.match, 'away') ? 'bg-primary/12' : '', isArriving(card.match.id, 'away') ? 'opacity-15' : '']"
              @click="pick(card.match, 'away')">
              <div class="flex min-w-0 items-center gap-2">
                <span class="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-[10px] font-bold text-primary">
                  {{ (teamFor(card.match.awayEntry, card.match.awayEntryId)?.team?.tag || '•').slice(0, 2).toUpperCase() }}
                </span>
                <span class="truncate text-xs font-semibold"
                  :class="isWinner(card.match, 'away') ? 'text-primary-hover' : 'text-text-primary'">
                  {{ labelFor(card.match.awayEntry, card.match.awayEntryId) }}
                </span>
              </div>
              <span class="flex shrink-0 items-center gap-2">
                <span v-if="isPicked(card.match, 'away')" title="Mon pronostic"
                  class="rounded-md border border-primary/60 px-1 text-[9px] font-bold tracking-wide text-primary uppercase">Mon prono</span>
                <span class="text-sm font-bold tabular-nums"
                  :class="isWinner(card.match, 'away') ? 'text-primary' : 'text-text-secondary'">
                  {{ card.match.awayScore ?? '–' }}
                </span>
              </span>
            </button>
          </article>
        </template>

        <!-- Le badge gagnant vole de sa carte vers sa place au tour suivant. -->
        <div v-for="flight in flyingTeams" :key="flight.key"
          class="pointer-events-none absolute z-30 flex h-9 max-w-48 items-center rounded-xl border border-primary bg-[#2B2442] px-3 text-xs font-bold text-primary-hover shadow-[0_0_22px_#9683EC77] team-flight"
          :style="{
            left: `${flight.sourceX}px`,
            top: `${flight.sourceY - 18}px`,
            '--move-x': `${flight.deltaX}px`,
            '--move-y': `${flight.deltaY}px`,
          }">
          <span class="truncate">{{ flight.label }}</span>
        </div>
      </div>
    </div>
    <p v-if="columns.length > 1" class="mt-3 text-xs leading-5 text-text-muted">
      Les qualifications suivent les liaisons nextMatchId / nextMatchSlot de ton backend. Les nouveaux vainqueurs sont animés lors de leur arrivée.
    </p>
  </section>
</template>

<style scoped>
.bracket-flow {
  stroke-dasharray: 12 8;
  animation: flow 1.4s linear infinite;
  filter: drop-shadow(0 0 4px #9683EC80);
}
.bracket-updated {
  animation: match-updated 1.7s ease-out;
}
@keyframes match-updated {
  0% { border-color: #A996F5; box-shadow: 0 0 0 0 #9683EC70, 0 0 32px #9683EC55; transform: scale(1.035); }
  50% { border-color: #9683EC; box-shadow: 0 0 0 6px #9683EC10, 0 0 22px #9683EC30; }
  100% { border-color: #2A2A38; box-shadow: 0 12px 26px #00000035; transform: scale(1); }
}
@keyframes flow {
  to { stroke-dashoffset: -40; }
}
@media (prefers-reduced-motion: reduce) {
  .bracket-flow, .bracket-updated { animation: none; }
}

.team-flight {
  will-change: transform, opacity;
  animation: team-progress 1.55s cubic-bezier(.2,.75,.2,1) forwards;
}
@keyframes team-progress {
  0% { transform: translate(0, 0) scale(.8); opacity: 0; }
  12% { transform: translate(0, 0) scale(1); opacity: 1; }
  45% { transform: translate(calc(var(--move-x) * 0.5), 0) scale(1.06); opacity: 1; }
  70% { transform: translate(calc(var(--move-x) * 0.5), var(--move-y)) scale(1); opacity: 1; }
  92% { transform: translate(var(--move-x), var(--move-y)) scale(1); opacity: 1; }
  100% { transform: translate(var(--move-x), var(--move-y)) scale(.98); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .team-flight { animation: none; }
}
</style>
