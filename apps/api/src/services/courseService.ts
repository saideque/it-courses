import { prisma } from '../lib/prisma'

export const courseService = {
  async listCourses(userId?: string) {
    const courses = await prisma.course.findMany({
      orderBy: { order: 'asc' },
      include: { _count: { select: { lessons: true } } },
    })

    // For an authenticated user, count completed lessons per course.
    const completedByCourse = new Map<string, number>()
    if (userId) {
      const completed = await prisma.userProgress.findMany({
        where: { userId, completed: true },
        select: { lesson: { select: { courseId: true } } },
      })
      for (const p of completed) {
        const cid = p.lesson.courseId
        completedByCourse.set(cid, (completedByCourse.get(cid) ?? 0) + 1)
      }
    }

    return courses.map(c => ({
      id: c.id,
      slug: c.slug,
      title: c.title,
      description: c.description,
      language: c.language,
      iconColor: c.iconColor,
      category: c.category,
      difficulty: c.difficulty,
      isPremium: c.isPremium,
      lessonCount: c._count.lessons,
      completedLessons: completedByCourse.get(c.id) ?? 0,
    }))
  },

  async getCourseBySlug(slug: string, userId?: string) {
    const course = await prisma.course.findUnique({
      where: { slug },
      include: {
        lessons: {
          orderBy: { order: 'asc' },
          select: {
            id: true, order: true, title: true, isPremium: true, xpReward: true,
            progress: userId ? { where: { userId }, select: { completed: true } } : false,
          },
        },
      },
    })
    if (!course) return null

    // Flatten each lesson's progress array into a plain `completed` flag.
    const lessons = course.lessons.map(({ progress, ...lesson }) => ({
      ...lesson,
      completed: Array.isArray(progress) ? progress.some((p) => p.completed) : false,
    }))

    return {
      ...course,
      lessons,
      lessonCount: lessons.length,
      completedLessons: lessons.filter((l) => l.completed).length,
    }
  },

  async getLessonById(id: string) {
    return prisma.lesson.findUnique({
      where: { id },
      include: { testCases: { orderBy: { order: 'asc' } } },
    })
  },
}
