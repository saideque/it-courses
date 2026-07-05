import { prisma } from '../lib/prisma'
import type { ContinueItem } from '@it-courses/shared'

export const progressService = {
  /** Courses the user has started but not finished, with the next lesson to do. */
  async getContinueLearning(userId: string): Promise<ContinueItem[]> {
    const courses = await prisma.course.findMany({
      orderBy: { order: 'asc' },
      select: {
        slug: true,
        title: true,
        iconColor: true,
        lessons: {
          orderBy: { order: 'asc' },
          select: { id: true, progress: { where: { userId }, select: { completed: true } } },
        },
      },
    })

    const items: ContinueItem[] = []
    for (const c of courses) {
      const total = c.lessons.length
      if (total === 0) continue
      const completed = c.lessons.filter((l) => l.progress.some((p) => p.completed)).length
      if (completed === 0 || completed === total) continue // not started or already done
      const next = c.lessons.find((l) => !l.progress.some((p) => p.completed))
      if (!next) continue
      items.push({ slug: c.slug, title: c.title, iconColor: c.iconColor, completed, total, nextLessonId: next.id })
    }
    return items
  },

  async getUserProgress(userId: string) {
    const progress = await prisma.userProgress.findMany({
      where: { userId },
      select: { lessonId: true, completed: true, xpEarned: true, completedAt: true },
    })
    const totalXp = progress.reduce((sum, p) => sum + p.xpEarned, 0)
    const completedLessons = progress.filter(p => p.completed).length
    return { progress, totalXp, completedLessons }
  },

  async markLessonComplete(userId: string, lessonId: string, userRole: string): Promise<{ xpEarned: number; alreadyCompleted: boolean }> {
    const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } })
    if (!lesson) throw new Error('LESSON_NOT_FOUND')
    // Don't let FREE users earn XP on gated lessons they can't access.
    if (lesson.isPremium && userRole === 'FREE') throw new Error('PREMIUM_REQUIRED')

    const existing = await prisma.userProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
    })
    if (existing?.completed) return { xpEarned: 0, alreadyCompleted: true }

    await prisma.userProgress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      update: { completed: true, xpEarned: lesson.xpReward, completedAt: new Date() },
      create: { userId, lessonId, completed: true, xpEarned: lesson.xpReward, completedAt: new Date() },
    })

    return { xpEarned: lesson.xpReward, alreadyCompleted: false }
  },
}
