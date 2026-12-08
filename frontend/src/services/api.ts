import axios, { AxiosError, type AxiosRequestConfig } from 'axios'

export const TOKEN_STORAGE_KEY = 'la-ligue:access-token'

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly fieldErrors: Record<string, string> = {},
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

// Une seule instance Axios pour toute l'application.
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3333/api/v1',
  headers: { Accept: 'application/json' },
  timeout: 15000,
})

// Ajoute le token pour les requêtes qui demandent une authentification.
// Utilise `authenticated: true` dans notre fonction api() plus bas.
apiClient.interceptors.request.use((config) => {
  if (config.headers.get('X-Requires-Auth') === 'true') {
    config.headers.delete('X-Requires-Auth')
    const token = localStorage.getItem(TOKEN_STORAGE_KEY)
    if (!token) throw new ApiError('Vous devez être connecté.', 401)
    config.headers.set('Authorization', `Bearer ${token}`)
  }
  return config
})

interface ErrorPayload {
  message?: string
  errors?: Array<{ field?: string; message?: string }>
}

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (error instanceof ApiError) return Promise.reject(error)

    if (!axios.isAxiosError(error)) {
      return Promise.reject(new ApiError('Une erreur inattendue est survenue.', 0))
    }

    const axiosError = error as AxiosError<ErrorPayload>
    const status = axiosError.response?.status ?? 0
    const data = axiosError.response?.data
    const fieldErrors: Record<string, string> = {}

    for (const issue of data?.errors ?? []) {
      if (issue.field && issue.message && !fieldErrors[issue.field]) {
        fieldErrors[issue.field] = issue.message
      }
    }

    const fallback =
      status === 0
        ? 'Impossible de contacter le serveur. Réessayez dans un instant.'
        : status === 401
          ? 'Identifiants invalides ou session expirée.'
          : status === 422
            ? 'Vérifiez les informations saisies.'
            : 'Une erreur est survenue.'

    return Promise.reject(new ApiError(data?.message ?? fallback, status, fieldErrors))
  },
)

interface ApiOptions {
  method?: AxiosRequestConfig['method']
  body?: unknown
  authenticated?: boolean
}

// Compatible avec les appels du store Pinia existant.
export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { method = 'GET', body, authenticated = false } = options
  const response = await apiClient.request<T>({
    url: path.replace(/^\//, ''),
    method,
    data: body,
    headers: authenticated ? { 'X-Requires-Auth': 'true' } : undefined,
  })
  return response.data
}
