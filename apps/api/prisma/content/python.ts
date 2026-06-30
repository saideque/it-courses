import type { LessonContent } from './types'

export const python: LessonContent[] = [
  {
    title: 'print()',
    theory: `## Вывод

\`print()\` печатает значение в консоль.

\`\`\`python
print("Привет!")
print(2 + 2)
\`\`\`

**Задание:** выведи \`Hello, World!\`.`,
    starterCode: `# Выведи Hello, World!\n`,
    xpReward: 10,
    tests: [{ description: 'Выводит «Hello, World!»', expectedOutput: 'Hello, World!' }],
  },
  {
    title: 'Переменные',
    theory: `## Переменные

В Python тип определяется автоматически.

\`\`\`python
name = "Аня"
age = 25
\`\`\`

**Задание:** создай переменную \`city = "Berlin"\` и выведи её.`,
    starterCode: `# Создай city и выведи его\n`,
    xpReward: 10,
    tests: [{ description: 'Выводит «Berlin»', expectedOutput: 'Berlin' }],
  },
  {
    title: 'Числа',
    theory: `## Арифметика

\`//\` — целочисленное деление, \`%\` — остаток, \`**\` — степень.

\`\`\`python
print(2 ** 10)  # 1024
\`\`\`

**Задание:** выведи площадь прямоугольника 7 × 8.`,
    starterCode: `a = 7\nb = 8\n# Выведи a * b\n`,
    xpReward: 15,
    tests: [{ description: 'Выводит 56', expectedOutput: '56' }],
  },
  {
    title: 'f-строки',
    theory: `## Форматирование строк

\`\`\`python
name = "Лев"
print(f"Привет, {name}!")
\`\`\`

**Задание:** выведи \`Мне 30 лет\`, подставив \`age\`.`,
    starterCode: `age = 30\n# Выведи: Мне 30 лет\n`,
    xpReward: 15,
    tests: [{ description: 'Выводит «Мне 30 лет»', expectedOutput: 'Мне 30 лет' }],
  },
  {
    title: 'Условия',
    theory: `## if / elif / else

\`\`\`python
if x > 0:
    print("плюс")
else:
    print("не плюс")
\`\`\`

**Задание:** выведи \`even\` для чётного числа, иначе \`odd\`.`,
    starterCode: `n = 8\n# Выведи even или odd\n`,
    xpReward: 20,
    tests: [{ description: 'Для 8 → «even»', expectedOutput: 'even' }],
  },
  {
    title: 'Циклы for и range',
    theory: `## Цикл for

\`\`\`python
for i in range(1, 4):
    print(i)  # 1 2 3
\`\`\`

**Задание:** выведи числа от 1 до 5, каждое на новой строке.`,
    starterCode: `# Выведи 1..5\n`,
    xpReward: 20,
    tests: [{ description: 'Выводит 1..5', expectedOutput: '1\n2\n3\n4\n5' }],
  },
  {
    title: 'Функции',
    theory: `## def

\`\`\`python
def square(x):
    return x * x

print(square(4))  # 16
\`\`\`

**Задание:** напиши \`double\` и выведи \`double(21)\`.`,
    starterCode: `def double(x):\n    pass  # верни x * 2\n\nprint(double(21))\n`,
    xpReward: 25,
    tests: [{ description: 'double(21) → 42', expectedOutput: '42' }],
  },
  {
    title: 'Списки',
    theory: `## Списки и сумма

\`\`\`python
nums = [1, 2, 3]
print(sum(nums))  # 6
\`\`\`

**Задание:** выведи сумму квадратов чисел \`[1,2,3,4]\` (1+4+9+16).`,
    starterCode: `nums = [1, 2, 3, 4]\n# Выведи сумму квадратов\n`,
    xpReward: 25,
    tests: [{ description: 'Сумма квадратов = 30', expectedOutput: '30' }],
  },
]
