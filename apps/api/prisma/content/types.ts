// Shape of a single authored lesson used by the seed script.
export type LessonContent = {
  title: string
  /** Markdown theory shown in the left panel. */
  theory: string
  /** Initial editor contents. */
  starterCode: string
  xpReward: number
  tests: {
    description: string
    /** For STDOUT: exact expected program output. For CONTAINS: required source substring. */
    expectedOutput: string
    checkType?: 'STDOUT' | 'CONTAINS'
  }[]
}
