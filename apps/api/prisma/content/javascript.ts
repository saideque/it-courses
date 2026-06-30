import type { LessonContent } from './types'

export const javascript: LessonContent[] = [
  {
    title: 'Вывод в консоль',
    theory: `## console.log

\`console.log()\` печатает значение в консоль — это главный инструмент, чтобы
увидеть результат работы программы.

\`\`\`js
console.log('Привет!')
console.log(2 + 2)
\`\`\`

**Задание:** выведи строку \`Hello, World!\`.`,
    starterCode: `// Выведи Hello, World!\n`,
    xpReward: 10,
    tests: [{ description: 'Выводит «Hello, World!»', expectedOutput: 'Hello, World!' }],
  },
  {
    title: 'Переменные: let и const',
    theory: `## Переменные

\`let\` — переменная, которую можно менять. \`const\` — константа, её менять нельзя.

\`\`\`js
let age = 25
const name = 'Аня'
\`\`\`

**Задание:** объяви константу \`city\` со значением \`Berlin\` и выведи её.`,
    starterCode: `// Объяви const city = 'Berlin' и выведи его\n`,
    xpReward: 10,
    tests: [{ description: 'Выводит «Berlin»', expectedOutput: 'Berlin' }],
  },
  {
    title: 'Числа и арифметика',
    theory: `## Арифметика

Операторы: \`+\`, \`-\`, \`*\`, \`/\`, \`%\` (остаток от деления).

\`\`\`js
console.log(10 % 3) // 1
\`\`\`

**Задание:** выведи площадь прямоугольника со сторонами 7 и 8.`,
    starterCode: `const a = 7\nconst b = 8\n// Выведи площадь (a * b)\n`,
    xpReward: 15,
    tests: [{ description: 'Выводит 56', expectedOutput: '56' }],
  },
  {
    title: 'Строки и шаблоны',
    theory: `## Шаблонные строки

Обратные кавычки позволяют вставлять значения через \`\${...}\`.

\`\`\`js
const name = 'Лев'
console.log(\`Привет, \${name}!\`)
\`\`\`

**Задание:** выведи \`Мне 30 лет\`, подставив переменную \`age\`.`,
    starterCode: `const age = 30\n// Выведи: Мне 30 лет\n`,
    xpReward: 15,
    tests: [{ description: 'Выводит «Мне 30 лет»', expectedOutput: 'Мне 30 лет' }],
  },
  {
    title: 'Условия: if / else',
    theory: `## Ветвление

\`\`\`js
if (x > 0) {
  console.log('положительное')
} else {
  console.log('неположительное')
}
\`\`\`

**Задание:** выведи \`even\`, если число чётное, иначе \`odd\`. Число уже задано.`,
    starterCode: `const n = 8\n// Выведи even или odd в зависимости от чётности n\n`,
    xpReward: 20,
    tests: [{ description: 'Для 8 выводит «even»', expectedOutput: 'even' }],
  },
  {
    title: 'Циклы: for',
    theory: `## Цикл for

\`\`\`js
for (let i = 1; i <= 3; i++) {
  console.log(i)
}
\`\`\`

**Задание:** выведи числа от 1 до 5, каждое на новой строке.`,
    starterCode: `// Выведи числа 1..5, каждое на своей строке\n`,
    xpReward: 20,
    tests: [{ description: 'Выводит 1..5', expectedOutput: '1\n2\n3\n4\n5' }],
  },
  {
    title: 'Функции',
    theory: `## Функции

\`\`\`js
function square(x) {
  return x * x
}
console.log(square(4)) // 16
\`\`\`

**Задание:** напиши функцию \`double\`, которая возвращает удвоенное число, и выведи \`double(21)\`.`,
    starterCode: `function double(x) {\n  // верни x * 2\n}\nconsole.log(double(21))\n`,
    xpReward: 25,
    tests: [{ description: 'double(21) → 42', expectedOutput: '42' }],
  },
  {
    title: 'Массивы и map',
    theory: `## Массивы

\`map\` создаёт новый массив, применяя функцию к каждому элементу.

\`\`\`js
const nums = [1, 2, 3]
const doubled = nums.map(n => n * 2) // [2, 4, 6]
\`\`\`

**Задание:** возведи каждый элемент \`[1,2,3,4]\` в квадрат и выведи сумму результата (\`reduce\` или цикл).`,
    starterCode: `const nums = [1, 2, 3, 4]\n// Выведи сумму квадратов: 1+4+9+16\n`,
    xpReward: 25,
    tests: [{ description: 'Сумма квадратов = 30', expectedOutput: '30' }],
  },
]
