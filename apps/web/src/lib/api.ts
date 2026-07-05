import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'
import type { Course, Lesson, UserStats, CodeSubmission, CodeResult, CodeRunResult, ContinueItem, User } from '@it-courses/shared'

const baseURL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'

const ACCESS_KEY = 'accessToken'
const REFRESH_KEY = 'refreshToken'

// ─── Token storage (localStorage is the single source of truth) ───────────────

export function getAccessToken(): string | null {
  return typeof window !== 'undefined' ? localStorage.getItem(ACCESS_KEY) : null
}
export function getRefreshToken(): string | null {
  return typeof window !== 'undefined' ? localStorage.getItem(REFRESH_KEY) : null
}
export function setTokens(access: string, refresh: string): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(ACCESS_KEY, access)
  localStorage.setItem(REFRESH_KEY, refresh)
}
export function clearTokens(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(ACCESS_KEY)
  localStorage.removeItem(REFRESH_KEY)
}

// Called when refresh fails so the auth store can reset itself (registered by authStore).
let onAuthFailure: (() => void) | null = null
export function setOnAuthFailure(cb: () => void): void {
  onAuthFailure = cb
}

const http = axios.create({ baseURL, timeout: 15000 })

// Attach the access token to every request.
http.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ─── Transparent access-token refresh on 401 ──────────────────────────────────

let refreshPromise: Promise<string | null> | null = null

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken()
  if (!refreshToken) return null
  try {
    // Use a bare axios call so we don't recurse through this interceptor.
    const res = await axios.post<{ data: { accessToken: string; refreshToken: string } }>(
      `${baseURL}/auth/refresh`,
      { refreshToken },
    )
    setTokens(res.data.data.accessToken, res.data.data.refreshToken)
    return res.data.data.accessToken
  } catch {
    return null
  }
}

http.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined
    const status = error.response?.status
    const isAuthRoute = (original?.url ?? '').includes('/auth/')

    if (status === 401 && original && !original._retry && !isAuthRoute) {
      original._retry = true
      // Dedupe concurrent refreshes into a single request.
      if (!refreshPromise) {
        refreshPromise = refreshAccessToken().finally(() => {
          refreshPromise = null
        })
      }
      const newToken = await refreshPromise
      if (newToken) {
        original.headers.Authorization = `Bearer ${newToken}`
        return http(original)
      }
      // Refresh failed — session is dead.
      clearTokens()
      onAuthFailure?.()
    }

    return Promise.reject(error)
  },
)

export const api = {
  auth: {
    register: (email: string, password: string) =>
      http.post<{ data: { accessToken: string; refreshToken: string; user: User } }>('/auth/register', { email, password }),
    login: (email: string, password: string) =>
      http.post<{ data: { accessToken: string; refreshToken: string; user: User } }>('/auth/login', { email, password }),
    logout: (refreshToken: string) =>
      http.post('/auth/logout', { refreshToken }),
    forgot: (email: string) =>
      http.post<{ data: { ok: boolean } }>('/auth/forgot', { email }),
    reset: (token: string, newPassword: string) =>
      http.post<{ data: { ok: boolean } }>('/auth/reset', { token, newPassword }),
  },
  courses: {
    list: () => http.get<{ data: Course[] }>('/courses'),
    getBySlug: (slug: string) => http.get<{ data: Course & { lessons: Lesson[] } }>(`/courses/${slug}`),
  },
  lessons: {
    getById: (id: string) => http.get<{ data: Lesson }>(`/lessons/${id}`),
  },
  progress: {
    getAll: () => http.get<{ data: { progress: Array<{ lessonId: string; completed: boolean }>; totalXp: number; completedLessons: number } }>('/progress'),
    complete: (lessonId: string) => http.post<{ data: { xpEarned: number; unlockedAchievements: string[] } }>('/progress/complete', { lessonId }),
  },
  me: {
    stats: () => http.get<{ data: UserStats & { achievements: Array<{ id: string; type: string; unlockedAt: string }> } }>('/me/stats'),
    profile: () => http.get<{ data: User }>('/me/profile'),
    continue: () => http.get<{ data: ContinueItem[] }>('/me/continue'),
    updateProfile: (data: { name?: string | null; avatarUrl?: string | null }) =>
      http.patch<{ data: User }>('/me/profile', data),
    changePassword: (currentPassword: string, newPassword: string) =>
      http.patch<{ data: { ok: boolean } }>('/me/password', { currentPassword, newPassword }),
  },
  code: {
    submit: (payload: CodeSubmission) =>
      http.post<{ data: CodeResult }>('/code/submit', payload),
    run: (payload: { code: string; language: string; stdin?: string }) =>
      http.post<{ data: CodeRunResult }>('/code/run', payload),
  },
  billing: {
    checkout: () => http.post<{ data: { url: string } }>('/billing/checkout'),
  },
}
