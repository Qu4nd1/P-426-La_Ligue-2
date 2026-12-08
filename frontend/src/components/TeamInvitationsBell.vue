<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import {
  acceptTeamInvitation,
  declineTeamInvitation,
  listReceivedInvitations,
  type TeamInvitation,
} from '@/services/teams'

const auth = useAuthStore()
const open = ref(false)
const loading = ref(false)
const error = ref('')
const success = ref('')
const invitations = ref<TeamInvitation[]>([])
const workingId = ref<number | null>(null)
const pendingCount = computed(() => invitations.value.length)
const isLoggedIn = computed(() => auth.isAuthenticated)

async function refresh() {
  if (!isLoggedIn.value) {
    invitations.value = []
    return
  }
  loading.value = true
  error.value = ''
  try {
    invitations.value = await listReceivedInvitations()
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Impossible de charger les invitations.'
  } finally {
    loading.value = false
  }
}

async function respond(invitation: TeamInvitation, action: 'accept' | 'decline') {
  if (workingId.value !== null) return
  workingId.value = invitation.id
  error.value = ''
  success.value = ''
  try {
    if (action === 'accept') await acceptTeamInvitation(invitation.id)
    else await declineTeamInvitation(invitation.id)
    invitations.value = invitations.value.filter(item => item.id !== invitation.id)
    success.value = action === 'accept' ? `Tu as rejoint ${invitation.team?.name ?? "l'équipe"}.` : 'Invitation refusée.'
    window.dispatchEvent(new Event('la-ligue:teams-changed'))
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Impossible de répondre à l'invitation."
  } finally {
    workingId.value = null
  }
}

function toggle() {
  open.value = !open.value
  if (open.value) void refresh()
}
function closeOnEscape(event: KeyboardEvent) {
  if (event.key === 'Escape') open.value = false
}
function onChanged() { void refresh() }
let poll: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  if (isLoggedIn.value) void refresh()
  poll = setInterval(() => { if (isLoggedIn.value) void refresh() }, 30000)
  window.addEventListener('keydown', closeOnEscape)
  window.addEventListener('la-ligue:teams-changed', onChanged)
})
onUnmounted(() => {
  if (poll) clearInterval(poll)
  window.removeEventListener('keydown', closeOnEscape)
  window.removeEventListener('la-ligue:teams-changed', onChanged)
})
watch(isLoggedIn, (loggedIn) => {
  if (loggedIn) void refresh()
  else { open.value = false; invitations.value = []; error.value = '' }
})
</script>

<template>
  <div v-if="isLoggedIn" class="relative text-white">
    <button type="button" aria-label="Mes invitations" :aria-expanded="open" aria-haspopup="dialog"
      class="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#343447] bg-[#171722] text-[#C5B8FF] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#9683EC] hover:bg-[#262039] active:scale-95"
      @click="toggle">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-5 w-5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" /></svg>
      <span v-if="pendingCount" class="absolute -right-1 -top-1 min-w-5 rounded-full bg-[#9683EC] px-1 text-center text-[11px] font-bold text-[#0B0B10]">{{ pendingCount }}</span>
    </button>

    <div v-if="open" class="absolute right-0 top-12 z-[100] w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-[#373348] bg-[#171722] p-4 shadow-2xl" role="dialog" aria-label="Invitations reçues">
      <div class="mb-4 flex items-center justify-between gap-3">
        <h2 class="text-base font-bold">Mes invitations</h2>
        <button type="button" class="rounded-lg px-2 py-1 text-xs text-[#B6A4FF] transition hover:bg-[#28243A]" @click="refresh">Actualiser</button>
      </div>
      <p v-if="error" role="alert" class="mb-3 text-sm text-red-300">{{ error }}</p>
      <p v-if="success" role="status" class="mb-3 text-sm text-emerald-300">{{ success }}</p>
      <p v-if="loading && !invitations.length" class="text-sm text-[#A7A7BA]">Chargement…</p>
      <p v-else-if="!invitations.length" class="text-sm text-[#A7A7BA]">Aucune invitation en attente.</p>
      <ul v-else class="max-h-80 space-y-3 overflow-y-auto">
        <li v-for="invitation in invitations" :key="invitation.id" class="rounded-xl border border-[#2A2A38] bg-[#0F0F18] p-3">
          <div class="flex items-center gap-2">
            <img v-if="invitation.team?.logoUrl" :src="invitation.team.logoUrl" alt="" class="h-9 w-9 shrink-0 rounded-lg object-contain" />
            <div class="min-w-0"><p class="truncate text-sm font-semibold">{{ invitation.team?.name ?? `Équipe #${invitation.teamId}` }}</p><p class="text-xs text-[#A7A7BA]">T'invite à rejoindre l'équipe</p></div>
          </div>
          <div class="mt-3 flex gap-2">
            <button type="button" :disabled="workingId !== null" class="flex-1 rounded-lg bg-[#9683EC] px-3 py-2 text-xs font-bold text-[#0B0B10] transition hover:bg-[#B6A4FF] active:scale-95 disabled:opacity-50" @click="respond(invitation, 'accept')">Accepter</button>
            <button type="button" :disabled="workingId !== null" class="flex-1 rounded-lg border border-[#3C3C50] px-3 py-2 text-xs font-semibold transition hover:bg-[#292938] active:scale-95 disabled:opacity-50" @click="respond(invitation, 'decline')">Refuser</button>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>
