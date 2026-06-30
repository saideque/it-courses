import type { LessonContent } from './types'

// HTML has no stdout, so every test is a CONTAINS check on the source markup.
const C = 'CONTAINS' as const

export const html: LessonContent[] = [
  {
    title: 'Заголовки',
    theory: `## Заголовки

Теги \`<h1>\`–\`<h6>\` задают заголовки разного уровня.

\`\`\`html
<h1>Главный заголовок</h1>
\`\`\`

**Задание:** добавь заголовок первого уровня \`<h1>\`.`,
    starterCode: `<!-- Добавь заголовок <h1> -->\n`,
    xpReward: 10,
    tests: [{ description: 'Есть тег <h1>', expectedOutput: '<h1', checkType: C }],
  },
  {
    title: 'Абзацы',
    theory: `## Абзацы

Тег \`<p>\` — параграф текста.

\`\`\`html
<p>Это абзац.</p>
\`\`\`

**Задание:** добавь абзац \`<p>\` с любым текстом.`,
    starterCode: `<h1>Мой сайт</h1>\n<!-- Добавь абзац <p> -->\n`,
    xpReward: 10,
    tests: [{ description: 'Есть тег <p>', expectedOutput: '<p', checkType: C }],
  },
  {
    title: 'Ссылки',
    theory: `## Ссылки

\`\`\`html
<a href="https://example.com">Перейти</a>
\`\`\`

**Задание:** добавь ссылку с атрибутом \`href\`.`,
    starterCode: `<!-- Добавь ссылку <a href="..."> -->\n`,
    xpReward: 15,
    tests: [{ description: 'Есть <a href>', expectedOutput: '<a href', checkType: C }],
  },
  {
    title: 'Изображения',
    theory: `## Картинки

\`\`\`html
<img src="cat.png" alt="Кот">
\`\`\`

**Задание:** добавь изображение тегом \`<img>\`.`,
    starterCode: `<!-- Добавь <img src="..." alt="..."> -->\n`,
    xpReward: 15,
    tests: [{ description: 'Есть тег <img>', expectedOutput: '<img', checkType: C }],
  },
  {
    title: 'Списки',
    theory: `## Списки

\`<ul>\` — маркированный список, \`<li>\` — пункт.

\`\`\`html
<ul>
  <li>Первый</li>
  <li>Второй</li>
</ul>
\`\`\`

**Задание:** создай список \`<ul>\` хотя бы с одним \`<li>\`.`,
    starterCode: `<!-- Создай <ul> с <li> -->\n`,
    xpReward: 20,
    tests: [
      { description: 'Есть <ul>', expectedOutput: '<ul', checkType: C },
      { description: 'Есть <li>', expectedOutput: '<li', checkType: C },
    ],
  },
  {
    title: 'Структура документа',
    theory: `## Скелет страницы

\`\`\`html
<!DOCTYPE html>
<html>
  <head><title>Сайт</title></head>
  <body>...</body>
</html>
\`\`\`

**Задание:** добавь объявление \`<!DOCTYPE html>\` и тег \`<body>\`.`,
    starterCode: `<!-- Добавь DOCTYPE и body -->\n`,
    xpReward: 20,
    tests: [
      { description: 'Есть <!DOCTYPE html>', expectedOutput: '<!DOCTYPE html', checkType: C },
      { description: 'Есть <body>', expectedOutput: '<body', checkType: C },
    ],
  },
  {
    title: 'Формы и поля ввода',
    theory: `## Формы

\`\`\`html
<form>
  <input type="text" name="login">
</form>
\`\`\`

**Задание:** добавь \`<form>\` с полем \`<input>\`.`,
    starterCode: `<!-- Добавь форму с input -->\n`,
    xpReward: 25,
    tests: [
      { description: 'Есть <form>', expectedOutput: '<form', checkType: C },
      { description: 'Есть <input>', expectedOutput: '<input', checkType: C },
    ],
  },
  {
    title: 'Семантические теги',
    theory: `## Семантика

\`<header>\`, \`<nav>\`, \`<main>\`, \`<footer>\` описывают смысл блоков.

\`\`\`html
<header>...</header>
<nav>...</nav>
\`\`\`

**Задание:** добавь \`<nav>\` для навигации.`,
    starterCode: `<header>\n  <!-- Добавь <nav> -->\n</header>\n`,
    xpReward: 25,
    tests: [{ description: 'Есть <nav>', expectedOutput: '<nav', checkType: C }],
  },
]
