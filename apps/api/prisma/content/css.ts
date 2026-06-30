import type { LessonContent } from './types'

// CSS is graded by CONTAINS checks (whitespace/case-insensitive), so
// "color: red" and "color:red" both match expected "color:".
const C = 'CONTAINS' as const

export const css: LessonContent[] = [
  {
    title: 'Цвет текста',
    theory: `## color

\`\`\`css
p {
  color: red;
}
\`\`\`

**Задание:** задай абзацу \`p\` свойство \`color\`.`,
    starterCode: `p {\n  /* задай color */\n}\n`,
    xpReward: 10,
    tests: [{ description: 'Используется color', expectedOutput: 'color:', checkType: C }],
  },
  {
    title: 'Фон',
    theory: `## background

\`\`\`css
body {
  background: #0d0d12;
}
\`\`\`

**Задание:** задай \`background\` элементу \`body\`.`,
    starterCode: `body {\n  /* задай background */\n}\n`,
    xpReward: 10,
    tests: [{ description: 'Используется background', expectedOutput: 'background', checkType: C }],
  },
  {
    title: 'Размер шрифта',
    theory: `## font-size

\`\`\`css
h1 {
  font-size: 32px;
}
\`\`\`

**Задание:** задай \`font-size\` заголовку \`h1\`.`,
    starterCode: `h1 {\n  /* задай font-size */\n}\n`,
    xpReward: 15,
    tests: [{ description: 'Используется font-size', expectedOutput: 'font-size', checkType: C }],
  },
  {
    title: 'Отступы',
    theory: `## margin и padding

\`margin\` — внешний отступ, \`padding\` — внутренний.

\`\`\`css
.box {
  margin: 16px;
  padding: 8px;
}
\`\`\`

**Задание:** задай \`.box\` оба отступа.`,
    starterCode: `.box {\n  /* margin и padding */\n}\n`,
    xpReward: 15,
    tests: [
      { description: 'Используется margin', expectedOutput: 'margin', checkType: C },
      { description: 'Используется padding', expectedOutput: 'padding', checkType: C },
    ],
  },
  {
    title: 'Рамка',
    theory: `## border

\`\`\`css
.card {
  border: 1px solid #2a2a33;
}
\`\`\`

**Задание:** добавь \`border\` элементу \`.card\`.`,
    starterCode: `.card {\n  /* задай border */\n}\n`,
    xpReward: 20,
    tests: [{ description: 'Используется border', expectedOutput: 'border', checkType: C }],
  },
  {
    title: 'Выравнивание текста',
    theory: `## text-align

\`\`\`css
.title {
  text-align: center;
}
\`\`\`

**Задание:** выровняй \`.title\` по центру (\`text-align: center\`).`,
    starterCode: `.title {\n  /* выровняй по центру */\n}\n`,
    xpReward: 20,
    tests: [{ description: 'text-align: center', expectedOutput: 'text-align:center', checkType: C }],
  },
  {
    title: 'Flexbox',
    theory: `## display: flex

Flexbox выстраивает элементы в ряд или колонку.

\`\`\`css
.row {
  display: flex;
  gap: 12px;
}
\`\`\`

**Задание:** сделай \`.row\` флекс-контейнером.`,
    starterCode: `.row {\n  /* display: flex */\n}\n`,
    xpReward: 25,
    tests: [{ description: 'display: flex', expectedOutput: 'display:flex', checkType: C }],
  },
  {
    title: 'Grid',
    theory: `## display: grid

\`\`\`css
.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
}
\`\`\`

**Задание:** сделай \`.grid\` грид-контейнером.`,
    starterCode: `.grid {\n  /* display: grid */\n}\n`,
    xpReward: 25,
    tests: [{ description: 'display: grid', expectedOutput: 'display:grid', checkType: C }],
  },
]
