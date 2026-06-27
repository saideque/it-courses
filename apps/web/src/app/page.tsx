import { HeroSection } from '@/components/landing/HeroSection'
import { StatsRow } from '@/components/landing/StatsRow'
import { CoursesPreviewGrid } from '@/components/landing/CoursesPreviewGrid'

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <StatsRow />
      <CoursesPreviewGrid />
    </>
  )
}
