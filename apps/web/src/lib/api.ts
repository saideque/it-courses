import axios from 'axios'
import type { Course, Lesson, UserStats, CodeSubmission, CodeResult, User } from '@it-courses/shared'

const http = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000',
  timeout: 15000,
})

// Attach access token from localStorage on each request
http.interceptors.request.use(config => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('accessToken')
    if (token) config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const api = {
  auth: {
    register: (email: string, password: string) =>
      http.post<{ data: { accessToken: string; refreshToken: string; user: User } }>('/auth/register', { email, password }),
    login: (email: string, password: string) =>
      http.post<{ data: { accessToken: string; refreshToken: string; user: User } }>('/auth/login', { email, password }),
    logout: (refreshToken: string) =>
      http.post('/auth/logout', { refreshToken }),
  },
  courses: {
    list: () => http.get<{ data: Course[] }>('/courses'),
    getBySlug: (slug: string) => http.get<{ data: Course & { lessons: Lesson[] } }>(`/courses/${slug}`),
  },
  lessons: {
    getById: (id: string) => http.get<{ data: Lesson }>(`/lessons/${id}`),
  },
  progress: {
    getAll: () => http.get<{ data: { progress: any[]; totalXp: number; completedLessons: number } }>('/progress'),
    complete: (lessonId: string) => http.post<{ data: { xpEarned: number; unlockedAchievements: string[] } }>('/progress/complete', { lessonId }),
  },
  me: {
    stats: () => http.get<{ data: UserStats & { achievements: Array<{ id: string; type: string; unlockedAt: string }> } }>('/me/stats'),
  },
  code: {
    submit: (payload: CodeSubmission) =>
      http.post<{ data: CodeResult }>('/code/submit', payload),
  },
}
