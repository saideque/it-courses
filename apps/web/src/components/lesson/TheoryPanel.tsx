import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { XpBadge } from '@/components/gamification/XpBadge'
import { StreakBadge } from '@/components/gamification/StreakBadge'
import type { Lesson } from '@/types'

interface TheoryPanelProps {
  lesson: Lesson
  xp: number
  streak: number
}

export function TheoryPanel({ lesson, xp, streak }: TheoryPanelProps) {
  return (
    <div className="h-full overflow-y-auto p-6">
      {/* XP and streak */}
      <div className="flex gap-2 mb-5">
        <XpBadge xp={xp} />
        <StreakBadge streak={streak} />
      </div>

      <h1 className="text-lg font-semibold text-text-primary mb-5">{lesson.title}</h1>

      <div className="prose prose-sm prose-invert max-w-none
        prose-headings:text-text-primary prose-headings:font-medium
        prose-p:text-text-muted prose-p:leading-relaxed
        prose-code:text-emerald-400 prose-code:bg-bg-elevated prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:font-mono prose-code:text-xs
        prose-pre:bg-[#15151C] prose-pre:border prose-pre:border-border prose-pre:rounded-card
        prose-strong:text-text-primary">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{lesson.theory}</ReactMarkdown>
      </div>
    </div>
  )
}
