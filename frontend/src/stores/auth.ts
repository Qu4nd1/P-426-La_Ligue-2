import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { api, ApiError, TOKEN_STORAGE_KEY } from '@/services/api'

export interface AuthUser {
  id: number
  fullName?: string | null
  username?: string | null
  email: string
  role?: string
  avatarUrl?: string | null
  initials?: string
  createdAt?: string
}

interface Session {
  user: AuthUser
  token: string | { value?: string; token?: string }
}

type ApiEnvelope<T> = { data: T } | T

interface RegisterPayload {
  fullName: string
  username: string
  email: string
  password: string
  passwordConfirmation: string
}

function unwrap<T>(response: ApiEnvelope<T>): T {
  return typeof response === 'object' && response !== null && 'data' in response
    ? response.data
    : response
}

function getToken(session: Session): string {
  const token = typeof session.token === 'string'
    ? session.token
    : (session.token?.value ?? session.token?.token)

  if (!token) throw new Error('Aucun jeton de connexion reçu du serveur.')
  return token
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(null)
  const token = ref<string | null>(localStorage.getItem(TOKEN_STORAGE_KEY))
  const loading = ref(false)
  const profileLoading = ref(false)

  const isAuthenticated = computed(() => Boolean(token.value))
  const isAdmin = computed(() => user.value?.role === 'admin')
  // Le backend peut ne pas renvoyer `username` dans sa réponse.
  const displayName = computed(() => (
    user.value?.username?.trim() ||
    user.value?.fullName?.trim() ||
    user.value?.email?.split('@')[0] ||
    'Mon profil'
  ))

  function setSession(response: ApiEnvelope<Session>) {
    const session = unwrap(response)
    const nextToken = getToken(session)
    localStorage.setItem(TOKEN_STORAGE_KEY, nextToken)
    token.value = nextToken
    user.value = session.user
  }

  function clearSession() {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    token.value = null
    user.value = null
  }

  async function login(email: string, password: string) {
    loading.value = true
    try {
      const result = await api<ApiEnvelope<Session>>('/auth/login', {
        method: 'POST',
        body: { email, password },
      })
      setSession(result)
    } finally {
      loading.value = false
    }
  }

  async function register(payload: RegisterPayload) {
    loading.value = true
    try {
      const result = await api<ApiEnvelope<Session>>('/auth/signup', {
        method: 'POST',
        body: payload,
      })
      setSession(result)
    } finally {
      loading.value = false
    }
  }

  async function loadProfile() {
    if (!token.value) return
    profileLoading.value = true
    try {
      const result = await api<ApiEnvelope<AuthUser | { user: AuthUser }>>(
        '/account/profile',
        { authenticated: true }
      )
      const payload = unwrap(result)
      user.value = 'user' in payload ? payload.user : payload
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        clearSession()
      } else {
        throw error
      }
    } finally {
      profileLoading.value = false
    }
  }

  async function logout() {
    try {
      if (token.value) {
        await api('/account/logout', { method: 'POST', authenticated: true })
      }
    } finally {
      // Même en cas d'erreur réseau, la session locale est supprimée.
      clearSession()
    }
  }

  return {
    user, token, loading, profileLoading, isAuthenticated, isAdmin, displayName,
    login, register, loadProfile, logout, clearSession,
  }
})
