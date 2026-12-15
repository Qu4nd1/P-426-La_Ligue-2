<script setup lang="ts">
import { reactive, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { ApiError } from '@/services/api'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()
const form = reactive({ email: '', password: '' })
const showPassword = ref(false)
const errorMessage = ref('')
const fieldErrors = ref<Record<string, string>>({})

async function submit() {
  errorMessage.value = ''
  fieldErrors.value = {}

  try {
    await auth.login(form.email.trim(), form.password)
    await router.push('/')
  } catch (error) {
    if (error instanceof ApiError) {
      errorMessage.value = error.message
      fieldErrors.value = error.fieldErrors
    } else {
      errorMessage.value = 'La connexion a échoué. Veuillez réessayer.'
    }
  }
}
</script>

<template>
  <section
    class="relative isolate flex min-h-[calc(100vh-4.5rem)] items-center justify-center overflow-hidden px-5 py-14 sm:px-6"
  >
    <div
      aria-hidden="true"
      class="pointer-events-none absolute -top-52 left-1/2 -z-10 size-[540px] -translate-x-1/2 rounded-full bg-primary/10 blur-[120px]"
    ></div>

    <div class="w-full max-w-md">
      <div class="mb-8 text-center">
        <p class="text-xs font-bold tracking-[0.2em] text-primary uppercase">
          Bienvenue sur La Ligue
        </p>
        <h1 class="mt-3 text-3xl font-black tracking-tight text-text-primary sm:text-4xl">
          Bon retour.
        </h1>
        <p class="mt-3 text-sm leading-6 text-text-secondary">
          Retrouve tes équipes, tournois et pronostics.
        </p>
      </div>

      <div
        class="rounded-3xl border border-border-custom bg-surface p-6 shadow-2xl shadow-black/20 sm:p-8"
      >
        <form class="space-y-5" @submit.prevent="submit" novalidate>
          <div
            v-if="errorMessage"
            role="alert"
            class="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
          >
            {{ errorMessage }}
          </div>

          <div>
            <label for="login-email" class="mb-2 block text-sm font-medium text-text-primary"
              >Adresse e-mail</label
            >
            <input
              id="login-email"
              v-model="form.email"
              type="email"
              autocomplete="email"
              required
              placeholder="exemple@email.com"
              :aria-invalid="Boolean(fieldErrors.email)"
              class="w-full rounded-xl border border-border-custom bg-background-secondary px-4 py-3 text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            <p v-if="fieldErrors.email" class="mt-1 text-xs text-danger">{{ fieldErrors.email }}</p>
          </div>

          <div>
            <label for="login-password" class="mb-2 block text-sm font-medium text-text-primary"
              >Mot de passe</label
            >
            <div class="relative">
              <input
                id="login-password"
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                required
                placeholder="Ton mot de passe"
                :aria-invalid="Boolean(fieldErrors.password)"
                class="w-full rounded-xl border border-border-custom bg-background-secondary px-4 py-3 pr-20 text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              <button
                type="button"
                class="absolute inset-y-0 right-3 text-xs font-medium text-text-secondary transition-colors hover:text-primary"
                :aria-label="showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
                @click="showPassword = !showPassword"
              >
                {{ showPassword ? 'Masquer' : 'Afficher' }}
              </button>
            </div>
            <p v-if="fieldErrors.password" class="mt-1 text-xs text-danger">
              {{ fieldErrors.password }}
            </p>
          </div>

          <button
            type="submit"
            :disabled="auth.loading"
            class="flex w-full items-center justify-center rounded-xl bg-primary px-5 py-3.5 text-sm font-bold text-background transition-all duration-200 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {{ auth.loading ? 'Connexion en cours…' : 'Se connecter' }}
          </button>
        </form>
        <p class="mt-7 border-t border-border-custom pt-6 text-center text-sm text-text-secondary">
          Pas encore de compte ?
          <RouterLink
            to="/register"
            class="font-semibold text-primary transition-colors hover:text-primary-hover"
            >Créer un compte</RouterLink
          >
        </p>
      </div>
    </div>
  </section>
</template>
