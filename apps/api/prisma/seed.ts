// apps/api/prisma/seed.ts
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const courses = [
  { slug: 'html',       title: 'HTML',       language: 'html',       iconColor: '#E34F26', category: 'FRONTEND' as const, difficulty: 'BEGINNER' as const,      isPremium: false, order: 1,  description: 'Основы разметки веб-страниц с нуля.' },
  { slug: 'css',        title: 'CSS',        language: 'css',        iconColor: '#2196F3', category: 'FRONTEND' as const, difficulty: 'BEGINNER' as const,      isPremium: false, order: 2,  description: 'Стилизация, Flexbox, Grid и анимации.' },
  { slug: 'javascript', title: 'JavaScript', language: 'javascript', iconColor: '#F7DF1E', category: 'FRONTEND' as const, difficulty: 'BEGINNER' as const,      isPremium: false, order: 3,  description: 'Язык программирования веба.' },
  { slug: 'typescript', title: 'TypeScript', language: 'typescript', iconColor: '#3178C6', category: 'FRONTEND' as const, difficulty: 'INTERMEDIATE' as const,  isPremium: false, order: 4,  description: 'Типизированный JavaScript.' },
  { slug: 'react',      title: 'React',      language: 'jsx',        iconColor: '#61DAFB', category: 'FRONTEND' as const, difficulty: 'INTERMEDIATE' as const,  isPremium: false, order: 5,  description: 'UI-библиотека от Meta.' },
  { slug: 'nextjs',     title: 'Next.js',    language: 'jsx',        iconColor: '#FFFFFF', category: 'FRONTEND' as const, difficulty: 'INTERMEDIATE' as const,  isPremium: true,  order: 6,  description: 'React-фреймворк с SSR и App Router.' },
  { slug: 'angular',    title: 'Angular',    language: 'typescript', iconColor: '#DD0031', category: 'FRONTEND' as const, difficulty: 'ADVANCED' as const,      isPremium: true,  order: 7,  description: 'Enterprise UI-фреймворк от Google.' },
  { slug: 'sass',       title: 'SASS/SCSS',  language: 'css',        iconColor: '#CC6699', category: 'FRONTEND' as const, difficulty: 'BEGINNER' as const,      isPremium: false, order: 8,  description: 'Препроцессор CSS.' },
  { slug: 'rxjs',       title: 'RxJS',       language: 'typescript', iconColor: '#B7178C', category: 'FRONTEND' as const, difficulty: 'ADVANCED' as const,      isPremium: true,  order: 9,  description: 'Реактивное программирование.' },
  { slug: 'nodejs',     title: 'Node.js',    language: 'javascript', iconColor: '#68A063', category: 'BACKEND' as const,  difficulty: 'INTERMEDIATE' as const,  isPremium: false, order: 10, description: 'JavaScript на сервере.' },
  { slug: 'python',     title: 'Python',     language: 'python',     iconColor: '#3572A5', category: 'BACKEND' as const,  difficulty: 'BEGINNER' as const,      isPremium: false, order: 11, description: 'Лаконичный язык для всего.' },
  { slug: 'java',       title: 'Java',       language: 'java',       iconColor: '#B07219', category: 'BACKEND' as const,  difficulty: 'INTERMEDIATE' as const,  isPremium: true,  order: 12, description: 'Строго типизированный OOP.' },
  { slug: 'cpp',        title: 'C++',        language: 'cpp',        iconColor: '#F34B7D', category: 'BACKEND' as const,  difficulty: 'ADVANCED' as const,      isPremium: true,  order: 13, description: 'Системное программирование.' },
  { slug: 'sql',        title: 'SQL',        language: 'sql',        iconColor: '#336791', category: 'BACKEND' as const,  difficulty: 'BEGINNER' as const,      isPremium: false, order: 14, description: 'Реляционные базы данных.' },
  { slug: 'mongodb',    title: 'MongoDB',    language: 'javascript', iconColor: '#47A248', category: 'BACKEND' as const,  difficulty: 'INTERMEDIATE' as const,  isPremium: false, order: 15, description: 'NoSQL документная база.' },
  { slug: 'git',        title: 'Git',        language: 'bash',       iconColor: '#F05032', category: 'DEVOPS' as const,   difficulty: 'BEGINNER' as const,      isPremium: false, order: 16, description: 'Контроль версий.' },
  { slug: 'docker',     title: 'Docker',     language: 'bash',       iconColor: '#2496ED', category: 'DEVOPS' as const,   difficulty: 'INTERMEDIATE' as const,  isPremium: true,  order: 17, description: 'Контейнеризация приложений.' },
  { slug: 'jira',       title: 'JIRA',       language: 'text',       iconColor: '#0052CC', category: 'DEVOPS' as const,   difficulty: 'BEGINNER' as const,      isPremium: false, order: 18, description: 'Agile-управление проектами.' },
  { slug: 'rest-api',   title: 'REST API',   language: 'javascript', iconColor: '#FF6B35', category: 'API' as const,      difficulty: 'INTERMEDIATE' as const,  isPremium: false, order: 19, description: 'Проектирование HTTP API.' },
  { slug: 'graphql',    title: 'GraphQL',    language: 'javascript', iconColor: '#E10098', category: 'API' as const,      difficulty: 'INTERMEDIATE' as const,  isPremium: true,  order: 20, description: 'Язык запросов для API.' },
]

async function main() {
  console.log('Seeding courses...')

  for (const courseData of courses) {
    const course = await prisma.course.upsert({
      where: { slug: courseData.slug },
      update: {},
      create: courseData,
    })

    // Create 3 sample lessons per course (first 3 always free)
    for (let i = 1; i <= 3; i++) {
      await prisma.lesson.upsert({
        where: { courseId_order: { courseId: course.id, order: i } },
        update: {},
        create: {
          courseId: course.id,
          order: i,
          title: `Урок ${i}: ${i === 1 ? 'Введение' : i === 2 ? 'Основы' : 'Практика'}`,
          theory: `## Урок ${i}\n\nТеоретический материал для урока ${i} курса ${course.title}.`,
          starterCode: `// Напишите ваш код здесь\n`,
          isPremium: false,
          xpReward: 10,
          testCases: {
            create: [
              { description: 'Базовый тест', expectedOutput: 'ok', order: 1 }
            ]
          }
        },
      })
    }

    console.log(`  ✓ ${course.title}`)
  }

  console.log('Seed complete.')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
