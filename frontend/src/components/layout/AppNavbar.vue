<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import TeamInvitationsBell from '@/components/TeamInvitationsBell.vue'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const menuOpen = ref(false)
const logoutError = ref('')

const links = computed(() => [
  { label: 'Accueil', to: '/' },
  { label: 'Tournois', to: '/tournaments' },
  { label: 'Jeux', to: '/games' },
  { label: 'Équipes', to: '/teams' },
  { label: 'Classements', to: '/rankings' },
  { label: 'Pronostics', to: '/predictions' },
  ...(auth.isAdmin ? [{ label: 'Administration', to: '/admin' }] : []),
])

function isActive(path: string) {
  return path === '/'
    ? route.path === '/'
    : route.path === path || route.path.startsWith(`${path}/`)
}

async function logout() {
  logoutError.value = ''
  try {
    await auth.logout()
  } catch {
    logoutError.value = 'Session locale fermée. La révocation serveur est à vérifier.'
  }
  menuOpen.value = false
  await router.push('/login')
}

watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false
  },
)
</script>

<template>
  <header
    class="sticky top-0 z-50 border-b border-border-custom/80 bg-background/90 backdrop-blur-xl"
  >
    <nav
      class="mx-auto flex min-h-18 max-w-7xl items-center justify-between gap-4 px-5 sm:px-6 lg:px-8"
      aria-label="Navigation principale"
    >
      <RouterLink
        to="/"
        class="group flex shrink-0 items-center gap-3"
        aria-label="La Ligue — Accueil"
      >
        <span
          class="flex size-10 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 transition-colors group-hover:bg-primary/20"
        >
          <svg
            viewBox="0 0 32 32"
            aria-hidden="true"
            class="size-6 fill-none stroke-primary stroke-[2.3]"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M7 8v16h18M12 8v11h12" />
            <path d="m18 8 7 7-7 7" />
          </svg>
        </span>
        <span class="text-lg font-black tracking-[0.11em] text-text-primary"
          >LA <span class="text-primary">LIGUE</span></span
        >
      </RouterLink>

      <div class="hidden items-center gap-1 xl:flex">
        <RouterLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          :aria-current="isActive(link.to) ? 'page' : undefined"
          class="rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-200"
          :class="
            isActive(link.to)
              ? 'bg-primary/10 text-primary'
              : 'text-text-secondary hover:bg-white/5 hover:text-text-primary'
          "
        >
          {{ link.label }}
        </RouterLink>
      </div>

      <div class="flex items-center gap-2 sm:gap-3">
        <template v-if="auth.isAuthenticated">
          <RouterLink
            to="/profile"
            class="group flex min-w-0 items-center gap-2 rounded-xl border border-border-custom px-2 py-1.5 transition-colors hover:border-primary/50 hover:bg-surface sm:gap-3 sm:pr-3"
            aria-label="Voir mon profil"
          >
            <span
              class="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-primary/35 bg-primary/15"
            >
              <img
                v-if="auth.user?.avatarUrl"
                :src="auth.user.avatarUrl"
                alt="Avatar"
                class="size-full object-cover"
              />
              <svg
                v-else
                viewBox="0 0 24 24"
                aria-hidden="true"
                class="size-5 fill-none stroke-primary"
                stroke-width="1.7"
                stroke-linecap="round"
              >
                <circle cx="12" cy="8" r="3.5" />
                <path d="M5 20c.5-4.2 3-6.3 7-6.3s6.5 2.1 7 6.3" />
              </svg>
            </span>
            <span
              class="hidden max-w-28 truncate text-sm font-semibold text-text-primary sm:inline"
            >
              {{ auth.displayName }}
            </span>
          </RouterLink>
          <TeamInvitationsBell />
          <button
            type="button"
            @click="logout"
            class="hidden rounded-xl border border-border-custom px-4 py-2.5 text-sm font-medium text-text-secondary transition-colors hover:border-danger/50 hover:text-danger xl:inline-flex"
          >
            Déconnexion
          </button>
        </template>

        <template v-else>
          <RouterLink
            to="/login"
            class="hidden rounded-xl border border-border-custom px-4 py-2.5 text-sm font-medium text-text-primary transition-colors hover:border-primary/50 hover:bg-surface sm:inline-flex"
          >
            Connexion
          </RouterLink>
          <RouterLink
            to="/register"
            class="hidden rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-background transition-colors hover:bg-primary-hover sm:inline-flex"
          >
            S'inscrire
          </RouterLink>
        </template>

        <button
          type="button"
          class="inline-flex size-10 items-center justify-center rounded-xl border border-border-custom text-text-primary transition-colors hover:border-primary/60 xl:hidden"
          :aria-expanded="menuOpen"
          aria-controls="mobile-menu"
          :aria-label="menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'"
          @click="menuOpen = !menuOpen"
        >
          <svg
            v-if="!menuOpen"
            viewBox="0 0 24 24"
            class="size-5"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
          >
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
          <svg
            v-else
            viewBox="0 0 24 24"
            class="size-5"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
          >
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>
      </div>
    </nav>

    <p v-if="logoutError" role="alert" class="mx-auto max-w-7xl px-5 pb-2 text-xs text-danger">
      {{ logoutError }}
    </p>

    <div
      v-if="menuOpen"
      id="mobile-menu"
      class="border-t border-border-custom bg-background px-5 pb-5 pt-3 xl:hidden"
    >
      <div class="mx-auto flex max-w-7xl flex-col gap-1">
        <RouterLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="rounded-xl px-4 py-3 text-sm font-medium transition-colors"
          :class="
            isActive(link.to)
              ? 'bg-primary/10 text-primary'
              : 'text-text-secondary hover:bg-surface hover:text-text-primary'
          "
        >
          {{ link.label }}
        </RouterLink>

        <div
          v-if="auth.isAuthenticated"
          class="mt-3 flex flex-col gap-2 border-t border-border-custom pt-4"
        >
          <RouterLink
            to="/profile"
            class="rounded-xl bg-surface px-4 py-3 text-sm font-semibold text-text-primary"
          >
            Mon profil · {{ auth.displayName }}
          </RouterLink>
          <button
            type="button"
            @click="logout"
            class="rounded-xl border border-border-custom px-4 py-3 text-left text-sm font-medium text-danger"
          >
            Déconnexion
          </button>
        </div>
        <div v-else class="mt-3 flex gap-3 border-t border-border-custom pt-4 sm:hidden">
          <RouterLink
            to="/login"
            class="flex-1 rounded-xl border border-border-custom px-4 py-3 text-center text-sm font-medium"
          >
            Connexion
          </RouterLink>
          <RouterLink
            to="/register"
            class="flex-1 rounded-xl bg-primary px-4 py-3 text-center text-sm font-bold text-background"
          >
            S'inscrire
          </RouterLink>
        </div>
      </div>
    </div>
  </header>
</template>
