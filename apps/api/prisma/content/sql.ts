import type { LessonContent } from './types'

// Runs on SQLite via Piston. Default output mode is "list": columns joined by
// "|", rows by newline, no header. Expected outputs below match that format.
export const sql: LessonContent[] = [
  {
    title: 'SELECT — выбор значения',
    theory: `## SELECT

\`SELECT\` возвращает данные. Можно выбрать даже литерал.

\`\`\`sql
SELECT 'Hello, World!';
\`\`\`

**Задание:** выбери строку \`Hello, World!\`.`,
    starterCode: `-- Выбери 'Hello, World!'\n`,
    xpReward: 10,
    tests: [{ description: 'Возвращает «Hello, World!»', expectedOutput: 'Hello, World!' }],
  },
  {
    title: 'Вычисления',
    theory: `## SQL как калькулятор

\`\`\`sql
SELECT 10 * 5;
\`\`\`

**Задание:** вычисли \`7 * 8\`.`,
    starterCode: `-- Вычисли 7 * 8\n`,
    xpReward: 10,
    tests: [{ description: 'Возвращает 56', expectedOutput: '56' }],
  },
  {
    title: 'CREATE TABLE и INSERT',
    theory: `## Таблицы

\`\`\`sql
CREATE TABLE users(id INTEGER, name TEXT);
INSERT INTO users VALUES (1, 'Ann');
SELECT name FROM users;
\`\`\`

**Задание:** выбери имя пользователя с \`id = 2\`.`,
    starterCode: `CREATE TABLE users(id INTEGER, name TEXT);\nINSERT INTO users VALUES (1, 'Ann'), (2, 'Bob');\n-- Выбери name, где id = 2\n`,
    xpReward: 20,
    tests: [{ description: 'Возвращает «Bob»', expectedOutput: 'Bob' }],
  },
  {
    title: 'WHERE — фильтрация',
    theory: `## WHERE

\`\`\`sql
SELECT * FROM nums WHERE x > 2;
\`\`\`

**Задание:** посчитай, сколько чисел больше 2.`,
    starterCode: `CREATE TABLE nums(x INTEGER);\nINSERT INTO nums VALUES (1), (2), (3), (4);\n-- Выбери COUNT(*) где x > 2\n`,
    xpReward: 20,
    tests: [{ description: 'Больше 2 — два числа', expectedOutput: '2' }],
  },
  {
    title: 'ORDER BY',
    theory: `## Сортировка

\`ORDER BY col DESC\` — по убыванию.

\`\`\`sql
SELECT name FROM users ORDER BY name;
\`\`\`

**Задание:** выбери наибольшее значение, отсортировав по убыванию и взяв первое (\`LIMIT 1\`).`,
    starterCode: `CREATE TABLE nums(x INTEGER);\nINSERT INTO nums VALUES (3), (9), (5);\n-- Выбери x, сортировка по убыванию, LIMIT 1\n`,
    xpReward: 25,
    tests: [{ description: 'Максимум = 9', expectedOutput: '9' }],
  },
  {
    title: 'COUNT и агрегаты',
    theory: `## Агрегатные функции

\`COUNT\`, \`SUM\`, \`AVG\`, \`MIN\`, \`MAX\`.

\`\`\`sql
SELECT COUNT(*) FROM users;
\`\`\`

**Задание:** посчитай сумму всех значений.`,
    starterCode: `CREATE TABLE t(x INTEGER);\nINSERT INTO t VALUES (10), (20), (30), (40);\n-- Выбери SUM(x)\n`,
    xpReward: 25,
    tests: [{ description: 'Сумма = 100', expectedOutput: '100' }],
  },
  {
    title: 'GROUP BY',
    theory: `## Группировка

\`\`\`sql
SELECT cat, SUM(amt) FROM sales GROUP BY cat;
\`\`\`

**Задание:** сгруппируй по категории и просуммируй, отсортируй по \`cat\`.`,
    starterCode: `CREATE TABLE sales(cat TEXT, amt INTEGER);\nINSERT INTO sales VALUES ('a', 10), ('a', 20), ('b', 5);\n-- SELECT cat, SUM(amt) ... GROUP BY cat ORDER BY cat\n`,
    xpReward: 30,
    tests: [{ description: 'a|30 и b|5', expectedOutput: 'a|30\nb|5' }],
  },
  {
    title: 'JOIN',
    theory: `## Соединение таблиц

\`\`\`sql
SELECT u.name, o.total
FROM users u JOIN orders o ON o.user_id = u.id;
\`\`\`

**Задание:** выбери имя пользователя и сумму его заказа.`,
    starterCode: `CREATE TABLE users(id INTEGER, name TEXT);\nCREATE TABLE orders(user_id INTEGER, total INTEGER);\nINSERT INTO users VALUES (1, 'Ann');\nINSERT INTO orders VALUES (1, 99);\n-- SELECT name, total через JOIN\n`,
    xpReward: 30,
    tests: [{ description: 'Ann|99', expectedOutput: 'Ann|99' }],
  },
]
