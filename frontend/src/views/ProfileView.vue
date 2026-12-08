<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const errorMessage = ref('')
const busy = ref(false)

onMounted(async () => {
  if (!auth.isAuthenticated) {
    await router.replace('/login')
    return
  }
  try {
    await auth.loadProfile()
    if (!auth.isAuthenticated) await router.replace('/login')
  } catch {
    errorMessage.value = 'Impossible de rafraîchir le profil pour le moment.'
  }
})

async function logout() {
  busy.value = true
  errorMessage.value = ''
  try {
    await auth.logout()
  } catch {
    errorMessage.value =
      'Le serveur n’a pas confirmé la déconnexion, mais la session locale a été fermée.'
  } finally {
    busy.value = false
  }
  await router.replace('/login')
}
</script>

<template>
  <main
    class="relative min-h-[calc(100vh-4.5rem)] overflow-hidden bg-background px-5 py-14 text-text-primary sm:px-6"
  >
    <div
      aria-hidden="true"
      class="pointer-events-none absolute -top-52 left-1/2 size-[520px] -translate-x-1/2 rounded-full bg-primary/10 blur-[110px]"
    ></div>
    <div class="relative mx-auto max-w-3xl">
      <div class="mb-8">
        <p class="text-xs font-bold tracking-[0.2em] text-primary uppercase">Espace joueur</p>
        <h1 class="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Mon profil</h1>
        <p class="mt-3 text-sm text-text-secondary">
          Retrouve tes informations personnelles sur La Ligue.
        </p>
      </div>

      <div
        v-if="auth.isAuthenticated"
        class="overflow-hidden rounded-3xl border border-border-custom bg-surface shadow-2xl shadow-black/20"
      >
        <div
          class="h-24 border-b border-primary/20 bg-linear-to-r from-primary-deep/25 via-primary/10 to-transparent"
        ></div>
        <div class="px-6 pb-7 sm:px-9">
          <div class="-mt-9 flex flex-wrap items-end gap-4">
            <span
              class="flex size-18 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-surface bg-[#29243E] shadow-lg"
            >
              <img
                v-if="auth.user?.avatarUrl"
                :src="auth.user.avatarUrl"
                alt="Photo de profil"
                class="size-full object-cover"
              />
              <svg
                v-else
                viewBox="0 0 24 24"
                aria-hidden="true"
                class="size-9 fill-none stroke-primary"
                stroke-width="1.5"
                stroke-linecap="round"
              >
                <circle cx="12" cy="8" r="3.5" />
                <path d="M5 20c.5-4.2 3-6.3 7-6.3s6.5 2.1 7 6.3" />
              </svg>
            </span>
            <div class="min-w-0 pb-1">
              <h2 class="break-words text-2xl font-bold">{{ auth.displayName }}</h2>
              <p class="text-sm text-text-secondary">
                {{ auth.user?.fullName || 'Joueur La Ligue' }}
              </p>
            </div>
          </div>

          <p
            v-if="errorMessage"
            role="alert"
            class="mt-6 rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm text-danger"
          >
            {{ errorMessage }}
          </p>

          <div class="mt-8 grid gap-4 sm:grid-cols-2">
            <div class="rounded-2xl border border-border-custom bg-background-secondary p-5">
              <p class="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Adresse e-mail
              </p>
              <p class="mt-2 break-all text-sm font-medium">{{ auth.user?.email || '—' }}</p>
            </div>
            <div class="rounded-2xl border border-border-custom bg-background-secondary p-5">
              <p class="text-xs font-semibold uppercase tracking-wider text-text-muted">Rôle</p>
              <p class="mt-2 text-sm font-medium">
                {{ auth.user?.role === 'admin' ? 'Administrateur' : 'Joueur' }}
              </p>
            </div>
            <div class="rounded-2xl border border-border-custom bg-background-secondary p-5">
              <p class="text-xs font-semibold uppercase tracking-wider text-text-muted">Pseudo</p>
              <p class="mt-2 break-words text-sm font-medium">
                {{ auth.user?.username || 'Non fourni par l’API' }}
              </p>
            </div>
            <div class="rounded-2xl border border-border-custom bg-background-secondary p-5">
              <p class="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Identifiant joueur
              </p>
              <p class="mt-2 text-sm font-medium">#{{ auth.user?.id ?? '—' }}</p>
            </div>
          </div>

          <div class="mt-8 flex flex-wrap items-center gap-3 border-t border-border-custom pt-6">
            <RouterLink
              to="/"
              class="rounded-xl bg-primary px-5 py-3 text-sm font-bold text-background transition-colors hover:bg-primary-hover"
            >
              Retour à l'accueil
            </RouterLink>
            <button
              type="button"
              :disabled="busy"
              @click="logout"
              class="rounded-xl border border-border-custom px-5 py-3 text-sm font-medium text-text-secondary transition-colors hover:border-danger/50 hover:text-danger disabled:opacity-50"
            >
              {{ busy ? 'Déconnexion…' : 'Se déconnecter' }}
            </button>
          </div>
        </div>
      </div>

      <div
        v-else
        class="rounded-2xl border border-border-custom bg-surface p-6 text-text-secondary"
      >
        Redirection vers la connexion…
      </div>
    </div>
  </main>
</template>
