<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { ApiError } from '@/services/api'
import TeamInvitationsBell from '@/components/TeamInvitationsBell.vue'
import { createTeam, deleteTeam, inviteTeamMember, listTeams, leaveTeam, type Team } from '@/services/teams'

const auth = useAuthStore()
const teams = ref<Team[]>([])
const loading = ref(true)
const loadError = ref('')
const search = ref('')
const filter = ref<'all' | 'mine'>('all')
const showCreate = ref(false)
const creating = ref(false)
const createError = ref('')
const success = ref('')
const form = reactive({ name: '', tag: '', description: '', logoUrl: '' })
const deleteFor = ref<Team | null>(null)
const deleting = ref(false)
const deleteError = ref('')
const inviteFor = ref<Team | null>(null)
const inviteUsername = ref('')
const inviting = ref(false)
const inviteError = ref('')
const inviteSuccess = ref('')
const anyModalOpen = computed(() => showCreate.value || !!inviteFor.value || !!deleteFor.value)
watch(anyModalOpen, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
})
onUnmounted(() => { document.body.style.overflow = '' })
function onEscape(e: KeyboardEvent) {
  if (e.key !== 'Escape') return
  if (showCreate.value) closeCreate()
  else if (inviteFor.value) closeInvite()
  else closeDelete()
}
onMounted(() => window.addEventListener('keydown', onEscape))
onUnmounted(() => window.removeEventListener('keydown', onEscape))

function openDelete(team: Team) {
  if (!isLoggedIn.value || Number(team.captainId) !== myId.value) return
  deleteError.value = ''
  deleteFor.value = team
}
function closeDelete() {
  if (!deleting.value) deleteFor.value = null
}
async function confirmDelete() {
  if (!deleteFor.value || deleting.value) return
  deleting.value = true
  deleteError.value = ''
  const team = deleteFor.value
  try {
    await deleteTeam(team.id)
    deleteFor.value = null
    success.value = `L'équipe ${team.name} a été supprimée.`
    teams.value = teams.value.filter(t => t.id !== team.id)
    await refreshTeams()
  } catch (error) {
    deleteError.value = error instanceof Error ? error.message : "Impossible de supprimer l'équipe."
  } finally {
    deleting.value = false
  }
}

function openInvite(team: Team) {
  if (Number(team.captainId) !== myId.value) return
  inviteUsername.value = ''
  inviteError.value = ''
  inviteSuccess.value = ''
  inviteFor.value = team
}
function closeInvite() {
  if (!inviting.value) inviteFor.value = null
}
async function submitInvite() {
  if (!inviteFor.value || inviting.value) return
  const username = inviteUsername.value.trim().replace(/^@/, '')
  if (!username) { inviteError.value = 'Saisis le pseudo du joueur.'; return }
  inviteError.value = ''
  inviting.value = true
  try {
    await inviteTeamMember(inviteFor.value.id, username)
    inviteSuccess.value = `Invitation envoyée à @${username}.`
    inviteUsername.value = ''
  } catch (error) {
    inviteError.value = error instanceof Error ? error.message : "Impossible d'envoyer l'invitation. Vérifie que la route d'invitation est disponible."
  } finally {
    inviting.value = false
  }
}


const isLoggedIn = computed(() => auth.isAuthenticated)
const myId = computed(() => Number(auth.user?.id))
function isMember(team: Team) {
  return isLoggedIn.value && (Number(team.captainId) === myId.value ||
    !!team.teamMembers?.some(m => Number(m.userId) === myId.value && !m.leftAt))
}
const myTeams = computed(() => teams.value.filter(isMember))
const leaving = ref<number | null>(null)
const leaveError = ref('')
async function quitTeam(team: Team) {
  if (!isMember(team) || Number(team.captainId) === myId.value || leaving.value !== null) return
  if (!window.confirm(`Quitter l'équipe ${team.name} ?`)) return
  leaving.value = team.id
  leaveError.value = ''; success.value = ''
  try {
    await leaveTeam(team.id)
    team.teamMembers = team.teamMembers?.filter(m => Number(m.userId) !== myId.value)
    success.value = `Tu as quitté l'équipe ${team.name}.`
    await refreshTeams()
  } catch (error) { leaveError.value = error instanceof Error ? error.message : 'Départ impossible.' }
  finally { leaving.value = null }
}
const filteredTeams = computed(() => {
  const query = search.value.trim().toLocaleLowerCase()
  return teams.value.filter(t => {
    if (filter.value === 'mine' && !isMember(t)) return false
    return !query || [t.name, t.tag, t.description ?? ''].some(v => v.toLocaleLowerCase().includes(query))
  })
})

async function refreshTeams() {
  loading.value = true
  loadError.value = ''
  try {
    teams.value = await listTeams()
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : 'Impossible de charger les équipes.'
  } finally {
    loading.value = false
  }
}

function openCreate() {
  createError.value = ''
  success.value = ''
  showCreate.value = true
}

function closeCreate() {
  if (!creating.value) showCreate.value = false
}

async function submitCreate() {
  if (creating.value) return
  createError.value = ''
  const name = form.name.trim()
  const tag = form.tag.trim()
  const logoUrl = form.logoUrl.trim()
  if (name.length < 3 || name.length > 100 || tag.length < 2 || tag.length > 10) {
    createError.value = 'Le nom doit comporter 3 à 100 caractères et le tag 2 à 10 caractères.'
    return
  }
  if (logoUrl) {
    try {
      const url = new URL(logoUrl)
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error()
    } catch {
      createError.value = 'Le lien du logo doit être une URL HTTP(S) valide.'
      return
    }
  }
  creating.value = true
  try {
    await createTeam({
      name,
      tag,
      ...(form.description.trim() ? { description: form.description.trim() } : {}),
      ...(logoUrl ? { logoUrl } : {}),
    })
    showCreate.value = false
    Object.assign(form, { name: '', tag: '', description: '', logoUrl: '' })
    success.value = 'Ton équipe a été créée. Tu en es maintenant le capitaine.'
    filter.value = 'all'
    search.value = ''
    await refreshTeams()
  } catch (error) {
    createError.value = error instanceof ApiError
      ? error.fieldErrors.name || error.fieldErrors.tag || error.message
      : error instanceof Error ? error.message : "Impossible de créer l'équipe."
  } finally {
    creating.value = false
  }
}

onMounted(refreshTeams)
onMounted(() => window.addEventListener('focus', refreshTeams))
onUnmounted(() => window.removeEventListener('focus', refreshTeams))
onMounted(() => window.addEventListener('la-ligue:teams-changed', refreshTeams))
onUnmounted(() => window.removeEventListener('la-ligue:teams-changed', refreshTeams))
</script>

<template>
  <main class="mx-auto max-w-7xl px-5 py-12 text-white sm:px-8">
    <div class="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
      <div>
        <p class="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-[#9683EC]">La Ligue / Communauté</p>
        <h1 class="text-4xl font-extrabold tracking-tight sm:text-5xl">Les équipes</h1>
        <p class="mt-4 max-w-2xl text-[#A7A7BA]">Découvre les équipes de La Ligue, ou rassemble tes joueurs pour participer aux tournois.</p>
      </div>
      <div class="flex shrink-0 items-center gap-3 self-start sm:self-end">
      <TeamInvitationsBell v-if="isLoggedIn" />
      <button v-if="isLoggedIn" type="button" @click="openCreate"
        class="team-create-button inline-flex w-fit shrink-0 self-start items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#9683EC] px-4 text-sm font-semibold text-[#0B0B10] hover:bg-[#B6A4FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9683EC]">
        <span class="text-xl leading-none" aria-hidden="true">+</span> Créer mon équipe
      </button>
      <RouterLink v-else to="/login" class="team-create-button inline-flex w-fit shrink-0 self-start items-center justify-center rounded-lg bg-[#9683EC] px-4 text-sm font-semibold text-[#0B0B10] hover:bg-[#B6A4FF]">Se connecter pour créer</RouterLink>
      </div>
    </div>

    <p v-if="leaveError" role="alert" class="mb-6 rounded-xl border border-danger/30 bg-danger/10 p-3 text-danger">{{ leaveError }}</p>
    <p v-if="success" role="status" class="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{{ success }}</p>

    <div class="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex flex-wrap items-center gap-3 text-sm text-[#B3B3C5]">
        <span class="rounded-lg border border-[#2A2A38] bg-[#171722] px-3 py-2">{{ teams.length }} équipe{{ teams.length > 1 ? 's' : '' }}</span>
        <span v-if="isLoggedIn" class="rounded-lg border border-[#2A2A38] bg-[#171722] px-3 py-2">{{ myTeams.length }} dans mes équipes</span>
      </div>
      <div class="flex flex-col gap-3 sm:flex-row">
        <div v-if="isLoggedIn" class="flex rounded-xl border border-[#2A2A38] bg-[#171722] p-1 text-sm">
          <button type="button" :aria-pressed="filter === 'all'" @click="filter = 'all'" :class="filter === 'all' ? 'bg-[#302B46] text-[#C5B8FF]' : 'text-[#A7A7BA] hover:text-white'" class="rounded-lg px-4 py-2 transition">Toutes</button>
          <button type="button" :aria-pressed="filter === 'mine'" @click="filter = 'mine'" :class="filter === 'mine' ? 'bg-[#302B46] text-[#C5B8FF]' : 'text-[#A7A7BA] hover:text-white'" class="rounded-lg px-4 py-2 transition">Mes équipes</button>
        </div>
        <input v-model="search" type="search" placeholder="Rechercher une équipe..." aria-label="Rechercher une équipe"
          class="w-full rounded-xl border border-[#343447] bg-[#171722] px-4 py-3 text-sm text-white outline-none placeholder:text-[#77778B] focus:border-[#9683EC] sm:w-72" />
      </div>
    </div>

    <p v-if="loading" class="text-[#A7A7BA]" role="status">Chargement des équipes…</p>
    <div v-else-if="loadError" class="rounded-2xl border border-red-500/30 bg-[#171722] p-7">
      <p role="alert" class="mb-4 text-red-300">{{ loadError }}</p>
      <button type="button" class="text-sm font-semibold text-[#B6A4FF] hover:underline" @click="refreshTeams">Réessayer</button>
    </div>
    <div v-else-if="!filteredTeams.length" class="rounded-2xl border border-[#2A2A38] bg-[#171722] px-6 py-14 text-center text-[#A7A7BA]">
      {{ search ? 'Aucune équipe ne correspond à ta recherche.' : filter === 'mine' ? "Tu ne fais partie d’aucune équipe." : 'Aucune équipe pour le moment.' }}
    </div>

    <div v-else class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <article v-for="team in filteredTeams" :key="team.id" class="group rounded-2xl border border-[#2A2A38] bg-[#171722] p-6 transition hover:border-[#9683EC]/60 hover:shadow-[0_12px_35px_rgba(150,131,236,0.10)]">
        <div class="mb-5 flex items-start justify-between gap-3">
          <div class="team-logo flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#3A3457] bg-[#29243E]">
            <img v-if="team.logoUrl" :src="team.logoUrl" :alt="`Logo de ${team.name}`" class="team-logo-img" loading="lazy" />
            <span v-else class="text-xl font-extrabold tracking-tight text-[#B6A4FF]">{{ team.tag?.slice(0, 3).toUpperCase() || team.name.slice(0, 2).toUpperCase() }}</span>
          </div>
          <span v-if="Number(team.captainId) === myId && isLoggedIn" class="rounded-full border border-[#9683EC]/30 bg-[#9683EC]/10 px-3 py-1 text-xs font-semibold text-[#C1B3FF]">Capitaine</span>
          <span v-else-if="isMember(team)" class="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">Membre</span>
          <span v-else class="rounded-lg bg-[#242433] px-3 py-1 text-xs font-semibold text-[#A7A7BA]">{{ team.tag }}</span>
        </div>
        <h2 class="truncate text-xl font-bold" :title="team.name">{{ team.name }}</h2>
        <p class="mt-1 text-sm font-medium text-[#B6A4FF]">[{{ team.tag }}]</p>
        <p class="mt-4 line-clamp-3 min-h-16 text-sm leading-relaxed text-[#A7A7BA]">{{ team.description || 'Cette équipe n’a pas encore de description.' }}</p>
        <div class="mt-5 border-t border-[#2A2A38] pt-4 text-xs text-[#85859D]">
          <span v-if="team.captain?.username">Capitaine : {{ team.captain.username }}</span>
          <span v-else>Équipe #{{ team.id }}</span>
        </div>
        <div v-if="isMember(team) && team.tournamentEntries?.length" class="mt-4 space-y-2 border-t border-border-custom pt-4">
          <p class="text-xs font-semibold text-text-muted">Inscriptions aux tournois</p>
          <div v-for="entry in team.tournamentEntries" :key="entry.id" class="flex flex-wrap items-center justify-between gap-2 text-xs">
            <RouterLink v-if="entry.tournament" :to="`/tournaments/${entry.tournament.id}`" class="text-text-secondary hover:text-primary">{{ entry.tournament.name }}</RouterLink>
            <span :class="entry.status === 'accepted' ? 'text-success' : entry.status === 'refused' ? 'text-danger' : 'text-warning'">{{ entry.status === 'accepted' ? 'Acceptée' : entry.status === 'refused' ? 'Refusée' : 'En attente' }}</span>
          </div>
        </div>
        <button v-if="isMember(team) && Number(team.captainId) !== myId" :disabled="leaving !== null" class="mt-4 w-full rounded-xl border border-danger/30 bg-danger/10 px-4 py-2.5 text-sm font-semibold text-danger transition hover:bg-danger/20 disabled:opacity-50" @click="quitTeam(team)">{{ leaving === team.id ? 'Départ…' : 'Quitter l’équipe' }}</button>
        <div v-if="isLoggedIn && Number(team.captainId) === myId" class="mt-4 flex flex-wrap gap-2">
          <button type="button"
            class="inline-flex min-h-10 flex-1 items-center justify-center rounded-xl border border-[#9683EC]/50 bg-[#9683EC]/10 px-4 text-sm font-semibold text-[#C6BAFF] hover:bg-[#9683EC]/20"
            @click="openInvite(team)">+ Inviter un membre</button>
          <button type="button" :aria-label="`Supprimer ${team.name}`"
            class="inline-flex min-h-10 items-center justify-center rounded-xl border border-red-400/30 bg-red-400/10 px-4 text-sm font-semibold text-red-300 hover:border-red-400/60 hover:bg-red-400/20"
            @click="openDelete(team)">Supprimer</button>
        </div>
      </article>
    </div>

    <Teleport to="body">
    <div v-if="showCreate" class="team-modal-overlay" @click.self="closeCreate">
      <section role="dialog" aria-modal="true" aria-labelledby="create-team-title" class="team-modal-panel w-full max-w-lg rounded-2xl border border-[#363347] bg-[#171722] p-6 shadow-2xl sm:p-8">
        <div class="mb-6 flex items-start justify-between gap-4">
          <div>
            <p class="mb-2 text-xs font-bold uppercase tracking-widest text-[#9683EC]">Nouvelle équipe</p>
            <h2 id="create-team-title" class="text-2xl font-bold">Créer mon équipe</h2>
            <p class="mt-2 text-sm text-[#A7A7BA]">Tu deviendras automatiquement capitaine.</p>
          </div>
          <button type="button" aria-label="Fermer" class="rounded-lg px-2 py-1 text-2xl text-[#A7A7BA] hover:bg-[#292938] hover:text-white" @click="closeCreate">×</button>
        </div>
        <form class="space-y-4" @submit.prevent="submitCreate">
          <div>
            <label for="team-name" class="mb-2 block text-sm font-medium">Nom de l'équipe <span class="text-[#9683EC]">*</span></label>
            <input id="team-name" v-model="form.name" required minlength="3" maxlength="100" autocomplete="off" placeholder="Ex. Phantom Esports" class="w-full rounded-xl border border-[#343447] bg-[#0B0B10] px-4 py-3 text-white outline-none focus:border-[#9683EC]" />
          </div>
          <div>
            <label for="team-tag" class="mb-2 block text-sm font-medium">Tag <span class="text-[#9683EC]">*</span></label>
            <input id="team-tag" v-model="form.tag" required minlength="2" maxlength="10" autocomplete="off" placeholder="Ex. PH" class="w-full rounded-xl border border-[#343447] bg-[#0B0B10] px-4 py-3 text-white outline-none focus:border-[#9683EC]" />
            <p class="mt-1 text-xs text-[#85859D]">Entre 2 et 10 caractères. Doit être unique.</p>
          </div>
          <div>
            <label for="team-description" class="mb-2 block text-sm font-medium">Description <span class="text-[#85859D]">(facultatif)</span></label>
            <textarea id="team-description" v-model="form.description" rows="3" maxlength="2000" placeholder="Présente ton équipe..." class="w-full resize-y rounded-xl border border-[#343447] bg-[#0B0B10] px-4 py-3 text-white outline-none focus:border-[#9683EC]" />
          </div>
          <div>
            <label for="team-logo" class="mb-2 block text-sm font-medium">URL du logo <span class="text-[#85859D]">(facultatif)</span></label>
            <input id="team-logo" v-model="form.logoUrl" type="url" maxlength="500" placeholder="https://exemple.com/logo.png" class="w-full rounded-xl border border-[#343447] bg-[#0B0B10] px-4 py-3 text-white outline-none focus:border-[#9683EC]" />
          </div>
          <p v-if="createError" role="alert" class="text-sm text-red-300">{{ createError }}</p>
          <div class="flex justify-end gap-3 pt-2">
            <button type="button" :disabled="creating" class="rounded-xl border border-[#343447] px-5 py-3 text-sm font-semibold text-[#C7C7D5] hover:bg-[#242433] disabled:opacity-50" @click="closeCreate">Annuler</button>
            <button type="submit" :disabled="creating" class="rounded-xl bg-[#9683EC] px-5 py-3 text-sm font-bold text-[#0B0B10] hover:bg-[#B6A4FF] disabled:cursor-wait disabled:opacity-60">{{ creating ? 'Création…' : "Créer l'équipe" }}</button>
          </div>
        </form>
      </section>
    </div>
    <div v-if="inviteFor" class="team-modal-overlay" @click.self="closeInvite">
      <section role="dialog" aria-modal="true" aria-labelledby="invite-team-title" class="team-modal-panel w-full max-w-md rounded-2xl border border-[#363347] bg-[#171722] p-6 text-white shadow-2xl sm:p-8">
        <div class="mb-5 flex items-start justify-between gap-4">
          <div>
            <p class="mb-2 text-xs font-bold uppercase tracking-widest text-[#9683EC]">Recrutement</p>
            <h2 id="invite-team-title" class="text-2xl font-bold">Inviter un membre</h2>
            <p class="mt-2 text-sm text-[#A7A7BA]">Envoyer une invitation pour rejoindre {{ inviteFor.name }}.</p>
          </div>
          <button type="button" aria-label="Fermer" class="rounded-lg px-2 py-1 text-2xl text-[#A7A7BA] hover:bg-[#292938] hover:text-white" @click="closeInvite">×</button>
        </div>
        <form @submit.prevent="submitInvite" class="space-y-4">
          <div>
            <label for="invite-username" class="mb-2 block text-sm font-medium">Pseudo du joueur</label>
            <input id="invite-username" v-model="inviteUsername" required maxlength="100" autocomplete="off" placeholder="Ex. Dyko" class="w-full rounded-xl border border-[#343447] bg-[#0B0B10] px-4 py-3 text-white outline-none focus:border-[#9683EC]" />
          </div>
          <p v-if="inviteError" role="alert" class="text-sm text-red-300">{{ inviteError }}</p>
          <p v-if="inviteSuccess" role="status" class="text-sm text-emerald-300">{{ inviteSuccess }}</p>
          <div class="flex justify-end gap-3 pt-2">
            <button type="button" :disabled="inviting" class="rounded-xl border border-[#343447] px-5 py-3 text-sm font-semibold text-[#C7C7D5] hover:bg-[#242433]" @click="closeInvite">Fermer</button>
            <button type="submit" :disabled="inviting" class="rounded-xl bg-[#9683EC] px-5 py-3 text-sm font-bold text-[#0B0B10] hover:bg-[#B6A4FF] disabled:opacity-60">{{ inviting ? 'Envoi…' : "Envoyer l’invitation" }}</button>
          </div>
        </form>
      </section>
    </div>
    <div v-if="deleteFor" class="team-modal-overlay" @click.self="closeDelete">
      <section role="alertdialog" aria-modal="true" aria-labelledby="delete-team-title" aria-describedby="delete-team-description"
        class="team-modal-panel w-full max-w-md rounded-2xl border border-red-400/20 bg-[#171722] p-6 text-white shadow-2xl sm:p-8">
        <p class="mb-2 text-xs font-bold uppercase tracking-widest text-red-300">Action irréversible</p>
        <h2 id="delete-team-title" class="text-2xl font-bold">Supprimer l'équipe ?</h2>
        <p id="delete-team-description" class="mt-3 text-sm leading-relaxed text-[#A7A7BA]">
          Tu es sur le point de supprimer <strong class="text-white">{{ deleteFor.name }}</strong>.
          Ses membres et ses éventuelles inscriptions en tournoi peuvent être affectés.
        </p>
        <p v-if="deleteError" role="alert" class="mt-4 text-sm text-red-300">{{ deleteError }}</p>
        <div class="mt-7 flex flex-wrap justify-end gap-3">
          <button type="button" :disabled="deleting" class="rounded-xl border border-[#343447] px-5 py-3 text-sm font-semibold text-[#C7C7D5] hover:bg-[#242433] disabled:opacity-50" @click="closeDelete">Annuler</button>
          <button type="button" :disabled="deleting" class="rounded-xl bg-red-500 px-5 py-3 text-sm font-bold text-white hover:bg-red-400 disabled:cursor-wait disabled:opacity-60" @click="confirmDelete">
            {{ deleting ? 'Suppression…' : 'Oui, supprimer' }}
          </button>
        </div>
      </section>
    </div>
    </Teleport>
  </main>
</template>

<style scoped>
/* Les styles globaux des boutons ne doivent pas étirer celui de création. */
.team-create-button {
  height: 38px !important;
  min-height: 38px !important;
  max-height: 38px !important;
  padding-top: 0 !important;
  padding-bottom: 0 !important;
  line-height: 1 !important;
  flex-grow: 0 !important;
  align-self: flex-start !important;
}
/* Transitions communes à toutes les actions de la page, y compris les popups. */
button, a, .team-create-button {
  transition: background-color 180ms ease, border-color 180ms ease,
    color 180ms ease, box-shadow 180ms ease, transform 180ms ease, opacity 180ms ease;
}
button:not(:disabled):hover, a:hover {
  transform: translateY(-2px);
}
button:not(:disabled):active, a:active {
  transform: translateY(0) scale(.975);
}
button:focus-visible, a:focus-visible {
  outline: 2px solid #9683EC;
  outline-offset: 3px;
}
button:disabled { cursor: not-allowed; }
@media (prefers-reduced-motion: reduce) {
  button, a, .team-create-button { transition: none !important; }
  button:hover, a:hover, button:active, a:active { transform: none !important; }
}

.team-logo {
  width: 64px;
  height: 64px;
  min-width: 64px;
  max-width: 64px;
  max-height: 64px;
}
.team-logo-img {
  display: block;
  width: 100% !important;
  height: 100% !important;
  max-width: 100% !important;
  max-height: 100% !important;
  object-fit: contain;
}
.team-modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(0, 0, 0, .78);
  backdrop-filter: blur(5px);
  animation: modal-fade 180ms ease both;
}
.team-modal-panel {
  max-height: calc(100dvh - 32px);
  overflow-y: auto;
  box-shadow: 0 24px 80px rgba(0, 0, 0, .65);
  animation: modal-enter 220ms cubic-bezier(.2,.8,.2,1) both;
}
@keyframes modal-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes modal-enter { from { opacity: 0; transform: translateY(12px) scale(.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
@media (prefers-reduced-motion: reduce) {
  .team-modal-overlay, .team-modal-panel { animation: none; }
}
</style>
