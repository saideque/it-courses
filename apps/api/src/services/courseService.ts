import { prisma } from '../lib/prisma'

export const courseService = {
  async listCourses() {
    const courses = await prisma.course.findMany({
      orderBy: { order: 'asc' },
      include: { _count: { select: { lessons: true } } },
    })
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
    return course
  },

  async getLessonById(id: string) {
    return prisma.lesson.findUnique({
      where: { id },
      include: { testCases: { orderBy: { order: 'asc' } } },
    })
  },
}
