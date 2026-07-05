// ─── Auth ────────────────────────────────────────────────────────────────────

export interface User {
  id: string
  email: string
  name: string | null
  avatarUrl: string | null
  role: 'FREE' | 'PREMIUM' | 'ADMIN'
  createdAt: string
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

// ─── Courses ─────────────────────────────────────────────────────────────────

export type Difficulty = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'
export type CourseCategory = 'FRONTEND' | 'BACKEND' | 'DEVOPS' | 'API'

export interface Course {
  id: string
  slug: string
  title: string
  description: string
  language: string          // e.g. 'javascript', 'python'
  iconColor: string         // brand hex, e.g. '#F7DF1E'
  category: CourseCategory
  difficulty: Difficulty
  isPremium: boolean
  lessonCount: number
  completedLessons?: number  // present when fetched by an authenticated user
}

// One in-progress course for the dashboard "continue learning" section.
export interface ContinueItem {
  slug: string
  title: string
  iconColor: string
  completed: number
  total: number
  nextLessonId: string
}

export interface Lesson {
  id: string
  courseId: string
  order: number
  title: string
  theory: string            // markdown
  starterCode: string
  testCases: TestCase[]
  isPremium: boolean
  xpReward: number
  completed?: boolean       // present on course-overview lessons for the current user
}

export type CheckType = 'STDOUT' | 'CONTAINS'

export interface TestCase {
  id: string
  description: string
  expectedOutput: string
  checkType: CheckType
}

// ─── Progress ────────────────────────────────────────────────────────────────

export interface UserProgress {
  lessonId: string
  completed: boolean
  xpEarned: number
  completedAt: string | null
}

export interface UserStats {
  totalXp: number
  currentStreak: number
  longestStreak: number
  completedLessons: number
  completedCourses: number
}

// ─── Code execution ──────────────────────────────────────────────────────────

export interface CodeSubmission {
  lessonId: string
  code: string
  language: string
}

export interface CodeResult {
  passed: boolean
  results: TestResult[]
  stdout: string | null
  stderr: string | null
  compileOutput: string | null
}

export interface TestResult {
  testCaseId: string
  description: string
  passed: boolean
  actualOutput: string | null
}

// Raw output of running code on the server (Piston) for non-browser languages.
export interface CodeRunResult {
  stdout: string
  stderr: string
  code: number
}

// ─── API responses ───────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T
  message?: string
}

export interface ApiError {
  error: string
  statusCode: number
}

// ─── Gamification ────────────────────────────────────────────────────────────

export type AchievementType =
  | 'FIRST_LESSON'
  | 'FIRST_COURSE'
  | 'STREAK_7'
  | 'STREAK_30'
  | 'XP_100'
  | 'XP_1000'

export interface Achievement {
  id: string
  type: AchievementType
  label: string
  unlockedAt: string
}
