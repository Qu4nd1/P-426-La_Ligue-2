<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { ApiError } from '@/services/api'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

const form = reactive({
  fullName: '',
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
})

const showPassword = ref(false)
const errorMessage = ref('')
const fieldErrors = ref<Record<string, string>>({})
const passwordsMatch = computed(() => form.password === form.confirmPassword)

async function submit() {
  errorMessage.value = ''
  fieldErrors.value = {}

  if (!passwordsMatch.value) {
    fieldErrors.value.confirmPassword = 'Les mots de passe ne correspondent pas.'
    return
  }

  try {
    await auth.register({
      fullName: form.fullName.trim(),
      username: form.username.trim(),
      email: form.email.trim(),
      password: form.password,
      passwordConfirmation: form.confirmPassword,
    })
    await router.push('/')
  } catch (error) {
    if (error instanceof ApiError) {
      errorMessage.value = error.message
      fieldErrors.value = error.fieldErrors
    } else {
      errorMessage.value = "L'inscription a échoué. Veuillez réessayer."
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

    <div class="w-full max-w-lg">
      <div class="mb-8 text-center">
        <p class="text-xs font-bold tracking-[0.2em] text-primary uppercase">
          Rejoins la compétition
        </p>
        <h1 class="mt-3 text-3xl font-black tracking-tight text-text-primary sm:text-4xl">
          Crée ton compte.
        </h1>
        <p class="mt-3 text-sm leading-6 text-text-secondary">Ton aventure e-sport commence ici.</p>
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

          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label for="register-name" class="mb-2 block text-sm font-medium">Nom complet</label>
              <input
                id="register-name"
                v-model="form.fullName"
                type="text"
                autocomplete="name"
                required
                placeholder="Prénom Nom"
                :aria-invalid="Boolean(fieldErrors.fullName)"
                class="w-full rounded-xl border border-border-custom bg-background-secondary px-4 py-3 text-sm outline-none transition-colors placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              <p v-if="fieldErrors.fullName" class="mt-1 text-xs text-danger">
                {{ fieldErrors.fullName }}
              </p>
            </div>
            <div>
              <label for="register-username" class="mb-2 block text-sm font-medium">Pseudo</label>
              <input
                id="register-username"
                v-model="form.username"
                type="text"
                autocomplete="username"
                required
                placeholder="Ton pseudo"
                :aria-invalid="Boolean(fieldErrors.username)"
                class="w-full rounded-xl border border-border-custom bg-background-secondary px-4 py-3 text-sm outline-none transition-colors placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              <p v-if="fieldErrors.username" class="mt-1 text-xs text-danger">
                {{ fieldErrors.username }}
              </p>
            </div>
          </div>

          <div>
            <label for="register-email" class="mb-2 block text-sm font-medium"
              >Adresse e-mail</label
            >
            <input
              id="register-email"
              v-model="form.email"
              type="email"
              autocomplete="email"
              required
              placeholder="exemple@email.com"
              :aria-invalid="Boolean(fieldErrors.email)"
              class="w-full rounded-xl border border-border-custom bg-background-secondary px-4 py-3 text-sm outline-none transition-colors placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            <p v-if="fieldErrors.email" class="mt-1 text-xs text-danger">{{ fieldErrors.email }}</p>
          </div>

          <div>
            <label for="register-password" class="mb-2 block text-sm font-medium"
              >Mot de passe</label
            >
            <div class="relative">
              <input
                id="register-password"
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="new-password"
                minlength="8"
                required
                placeholder="8 caractères minimum"
                :aria-invalid="Boolean(fieldErrors.password)"
                class="w-full rounded-xl border border-border-custom bg-background-secondary px-4 py-3 pr-20 text-sm outline-none transition-colors placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              <button
                type="button"
                class="absolute inset-y-0 right-3 text-xs font-medium text-text-secondary hover:text-primary"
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

          <div>
            <label for="register-confirm-password" class="mb-2 block text-sm font-medium"
              >Confirmer le mot de passe</label
            >
            <input
              id="register-confirm-password"
              v-model="form.confirmPassword"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="new-password"
              required
              placeholder="Répète ton mot de passe"
              :aria-invalid="Boolean(fieldErrors.confirmPassword)"
              class="w-full rounded-xl border border-border-custom bg-background-secondary px-4 py-3 text-sm outline-none transition-colors placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            <p v-if="fieldErrors.confirmPassword" class="mt-1 text-xs text-danger">
              {{ fieldErrors.confirmPassword }}
            </p>
          </div>

          <button
            type="submit"
            :disabled="auth.loading"
            class="flex w-full items-center justify-center rounded-xl bg-primary px-5 py-3.5 text-sm font-bold text-background transition-all duration-200 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {{ auth.loading ? 'Création du compte…' : 'Créer mon compte' }}
          </button>
        </form>

        <p class="mt-7 border-t border-border-custom pt-6 text-center text-sm text-text-secondary">
          Déjà inscrit ?
          <RouterLink
            to="/login"
            class="font-semibold text-primary transition-colors hover:text-primary-hover"
            >Se connecter</RouterLink
          >
        </p>
      </div>
    </div>
  </section>
</template>
