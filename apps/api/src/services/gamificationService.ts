import { prisma } from '../lib/prisma'
import { AchievementType } from '@prisma/client'

/** True if the user has completed every lesson of at least one (non-empty) course. */
async function hasCompletedAnyCourse(userId: string): Promise<boolean> {
  const [courses, completed] = await Promise.all([
    prisma.course.findMany({ select: { id: true, _count: { select: { lessons: true } } } }),
    prisma.userProgress.findMany({
      where: { userId, completed: true },
      select: { lesson: { select: { courseId: true } } },
    }),
  ])

  const doneByCourse = new Map<string, number>()
  for (const p of completed) {
    const cid = p.lesson.courseId
    doneByCourse.set(cid, (doneByCourse.get(cid) ?? 0) + 1)
  }

  return courses.some((c) => c._count.lessons > 0 && doneByCourse.get(c.id) === c._count.lessons)
}

export const gamificationService = {
  async updateStreak(userId: string): Promise<void> {
    const streak = await prisma.userStreak.findUnique({ where: { userId } })
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (!streak) return

    const lastActivity = streak.lastActivityDate ? new Date(streak.lastActivityDate) : null
    if (lastActivity) {
      lastActivity.setHours(0, 0, 0, 0)
      const diffDays = Math.floor((today.getTime() - lastActivity.getTime()) / 86400000)
      if (diffDays === 0) return // already updated today
      if (diffDays === 1) {
        // consecutive day
        const newStreak = streak.currentStreak + 1
        await prisma.userStreak.update({
          where: { userId },
          data: {
            currentStreak: newStreak,
            longestStreak: Math.max(streak.longestStreak, newStreak),
            lastActivityDate: today,
          },
        })
      } else {
        // streak broken
        await prisma.userStreak.update({
          where: { userId },
          data: { currentStreak: 1, lastActivityDate: today },
        })
      }
    } else {
      await prisma.userStreak.update({
        where: { userId },
        data: { currentStreak: 1, longestStreak: 1, lastActivityDate: today },
      })
    }
  },

  async checkAndUnlock(userId: string): Promise<AchievementType[]> {
    const [totalProgress, streak, existing] = await Promise.all([
      prisma.userProgress.aggregate({ where: { userId, completed: true }, _count: true, _sum: { xpEarned: true } }),
      prisma.userStreak.findUnique({ where: { userId } }),
      prisma.achievement.findMany({ where: { userId }, select: { type: true } }),
    ])

    const alreadyUnlocked = new Set(existing.map(a => a.type))
    const toUnlock: AchievementType[] = []
    const completedLessons = totalProgress._count
    const totalXp = totalProgress._sum.xpEarned ?? 0
    const currentStreak = streak?.currentStreak ?? 0

    // Only run the (heavier) course-completion query if FIRST_COURSE is still locked.
    const completedAnyCourse = alreadyUnlocked.has('FIRST_COURSE')
      ? false
      : await hasCompletedAnyCourse(userId)

    const checks: [AchievementType, boolean][] = [
      ['FIRST_LESSON', completedLessons >= 1],
      ['FIRST_COURSE', completedAnyCourse],
      ['XP_100', totalXp >= 100],
      ['XP_1000', totalXp >= 1000],
      ['STREAK_7', currentStreak >= 7],
      ['STREAK_30', currentStreak >= 30],
    ]

    for (const [type, condition] of checks) {
      if (condition && !alreadyUnlocked.has(type)) {
        toUnlock.push(type)
      }
    }

    if (toUnlock.length > 0) {
      await prisma.achievement.createMany({
        data: toUnlock.map(type => ({ userId, type })),
        skipDuplicates: true,
      })
    }

    return toUnlock
  },

  async getUserStats(userId: string) {
    const [progress, streak, achievements] = await Promise.all([
      prisma.userProgress.aggregate({ where: { userId, completed: true }, _count: true, _sum: { xpEarned: true } }),
      prisma.userStreak.findUnique({ where: { userId } }),
      prisma.achievement.findMany({ where: { userId }, orderBy: { unlockedAt: 'desc' } }),
    ])

    return {
      totalXp: progress._sum.xpEarned ?? 0,
      completedLessons: progress._count,
      currentStreak: streak?.currentStreak ?? 0,
      longestStreak: streak?.longestStreak ?? 0,
      achievements,
    }
  },
}
