import { prisma } from '../lib/prisma'

export const progressService = {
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
