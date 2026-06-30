import type { LessonContent } from './types'

export const typescript: LessonContent[] = [
  {
    title: 'Типы переменных',
    theory: `## Аннотации типов

TypeScript добавляет типы к JavaScript.

\`\`\`ts
let count: number = 5
let name: string = 'Аня'
let active: boolean = true
\`\`\`

**Задание:** объяви \`const year: number = 2026\` и выведи его.`,
    starterCode: `// Объяви year: number и выведи\n`,
    xpReward: 15,
    tests: [{ description: 'Выводит 2026', expectedOutput: '2026' }],
  },
  {
    title: 'Типизированные функции',
    theory: `## Параметры и возвращаемый тип

\`\`\`ts
function add(a: number, b: number): number {
  return a + b
}
\`\`\`

**Задание:** напиши \`triple(x: number): number\` и выведи \`triple(14)\`.`,
    starterCode: `function triple(x: number): number {\n  return 0 // замени\n}\nconsole.log(triple(14))\n`,
    xpReward: 20,
    tests: [{ description: 'triple(14) → 42', expectedOutput: '42' }],
  },
  {
    title: 'Объединения типов',
    theory: `## Union types

Значение может быть одного из нескольких типов.

\`\`\`ts
let id: number | string = 'abc'
\`\`\`

**Задание:** функция \`label(x: number | string)\` выводит \`число\` или \`строка\`. Выведи результат для \`42\`.`,
    starterCode: `function label(x: number | string): string {\n  return typeof x === 'number' ? 'число' : 'строка'\n}\nconsole.log(label(42))\n`,
    xpReward: 20,
    tests: [{ description: 'label(42) → «число»', expectedOutput: 'число' }],
  },
  {
    title: 'Интерфейсы',
    theory: `## interface

Описывает форму объекта.

\`\`\`ts
interface User { name: string; age: number }
const u: User = { name: 'Лев', age: 30 }
\`\`\`

**Задание:** опиши интерфейс \`Point { x: number; y: number }\` и выведи сумму координат точки \`{x:20,y:22}\`.`,
    starterCode: `interface Point { x: number; y: number }\nconst p: Point = { x: 20, y: 22 }\n// Выведи x + y\n`,
    xpReward: 25,
    tests: [{ description: 'Сумма координат = 42', expectedOutput: '42' }],
  },
  {
    title: 'Массивы и дженерики',
    theory: `## Типы массивов

\`\`\`ts
const nums: number[] = [1, 2, 3]
\`\`\`

**Задание:** отфильтруй чётные из \`[1,2,3,4,5,6]\` и выведи их количество.`,
    starterCode: `const nums: number[] = [1, 2, 3, 4, 5, 6]\n// Выведи количество чётных\n`,
    xpReward: 25,
    tests: [{ description: 'Чётных — 3', expectedOutput: '3' }],
  },
  {
    title: 'Тип-алиасы',
    theory: `## type

\`\`\`ts
type ID = number | string
type Status = 'on' | 'off'
\`\`\`

**Задание:** тип \`Status = 'on' | 'off'\`; функция \`toBool\` возвращает \`true\` для \`'on'\`. Выведи \`toBool('on')\`.`,
    starterCode: `type Status = 'on' | 'off'\nfunction toBool(s: Status): boolean {\n  return s === 'on'\n}\nconsole.log(toBool('on'))\n`,
    xpReward: 25,
    tests: [{ description: "toBool('on') → true", expectedOutput: 'true' }],
  },
  {
    title: 'Опциональные поля',
    theory: `## Необязательные свойства

\`?\` делает поле необязательным.

\`\`\`ts
interface Config { debug?: boolean }
\`\`\`

**Задание:** функция приветствия использует имя или \`'гость'\`, если имя не передано. Выведи результат без аргумента.`,
    starterCode: `function greet(name?: string): string {\n  return 'Привет, ' + (name ?? 'гость')\n}\nconsole.log(greet())\n`,
    xpReward: 25,
    tests: [{ description: 'greet() → «Привет, гость»', expectedOutput: 'Привет, гость' }],
  },
  {
    title: 'Дженерик-функции',
    theory: `## Generics

Функция, работающая с любым типом, сохраняя его.

\`\`\`ts
function first<T>(arr: T[]): T {
  return arr[0]
}
\`\`\`

**Задание:** используя \`first\`, выведи первый элемент \`[42, 7, 9]\`.`,
    starterCode: `function first<T>(arr: T[]): T {\n  return arr[0]\n}\nconsole.log(first([42, 7, 9]))\n`,
    xpReward: 30,
    tests: [{ description: 'Первый элемент = 42', expectedOutput: '42' }],
  },
]
