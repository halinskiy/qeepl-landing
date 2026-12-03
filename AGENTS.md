# qeepl-landing

Лендинг Qeepl: статический сайт на GitHub Pages, https://halinskiy.github.io/qeepl-landing/.
Вёрстка, отступы, анимации и компоненты взяты один в один с лендинга getcorder.com (того же автора),
тексты, картинки и иконки свои. Тема только тёмная (решение заказчика), акцент синий `#2f6fdb`.

## Стек

- Next.js 15 (App Router, `output: "export"`, `trailingSlash: true`), React 19, TypeScript strict.
- Tailwind CSS 4: токены в `tokens.css` (`@theme`), остальное в `src/app/globals.css`. Цвета только через
  токены. Синий для заливок `--color-accent`, для текста на тёмном `--color-accent-text` (контраст 6.4:1),
  текст на синей заливке `--color-on-accent`. Контраст текста не ниже 4.5:1.
- framer-motion 12: появление hero, морф «присутствия» (hero → окно How it works → кружок в углу →
  карточка скачивания), смена кадров How it works. Плавный скролл нативный, без JS-библиотек.
- Шрифты IBM Plex Sans / Serif / Mono через `next/font`.

## Где что

- `content/copy.json`: все тексты главной, меню, FAQ, футер. Правка текста = правка этого файла.
- `content/facts.json`: общие факты (определение, требования, подпись, данные, MCP-команды) для JSON-LD,
  llms.txt и страниц. `content/release.json`: последний релиз (версия, дата, DMG), пишет скрипт сборки.
- `content/pages/*.json`: тексты /download/, /changelog/, /docs/quick-start/, /docs/mcp/ (блоки p, ul, ol,
  code, table, figure, h3; внутри строк `code`, [ссылка](/путь/), **жирный**, подстановки `{{version}}` и
  др. из `docVars()` в `src/lib/doc-content.ts`; неизвестная подстановка роняет сборку).
  `content/changelog.json`: пункты changelog (см. ниже).
- `src/app/`: `layout.tsx` (общие meta), страницы `/`, `/download/`, `/changelog/`, `/docs/quick-start/`,
  `/docs/mcp/`, `/install/`, `/privacy-policy/`, `/terms/`, `llms.txt`, `llms-full.txt`, `manifest.ts`,
  `robots.ts`, `sitemap.ts`.
- `src/components/docs/DocBody.tsx`: страницы из `content/pages/*.json` в оболочке legal-страниц.
- `src/components/sections/`: секции главной по порядку из `src/app/page.tsx`.
- `src/components/hero/HeroVideo.*`: запись настоящего Qeepl в hero (`public/hero/hero.webm`, `hero.mp4`,
  постер `hero-poster.webp` = первый кадр). Видео грузится и играет только из скрипта: при reduced motion
  остаётся постер до выбора главы, вне экрана пауза, клик по видео = пауза/плей. Класс рамки
  `.hero-library-demo` общий с окном How it works (морф). `HeroChapters.tsx`: ряд глав под видео
  (`copy.json` → `hero.chapters`, секунды начала из `video/src/timeline.ts` → `CHAPTERS`), играющая
  отмечена и заполняется, клик играет с начала главы; на телефоне ряд листается вбок.
  `HeroSightContext.tsx` красит слово Sight, пока в кадре весь холст (секунды в константах файла),
  клик по слову перематывает к влёту в терминал или к отъезду.
- `src/components/presence/QeeplPresence.tsx`: морф-компаньон и карточка «Ready to zoom out?».
- `src/components/install/InstallClient.tsx`: страница после скачивания.

## Базовый путь

Сайт живёт под `/qeepl-landing` (`BASE_PATH` в `next.config.ts`). `<Link>` добавляет путь сам; обычные
`<a href>`, `<img src>`, иконки и манифест оборачивать в `withBase()` из `src/lib/base-path.ts`.
Переезд на свой домен: `BASE_PATH = ""`, `SITE_ORIGIN` в `src/lib/base-path.ts`, файл `public/CNAME`.

## Сборка и выкладка

```
npm ci
npm run build        # prebuild = scripts/sync-qeepl-version.mjs, результат в out/
```

`sync-qeepl-version.mjs` берёт `releases/latest` из публичного `halinskiy/qeepl-updates`, пишет
`content/release.json` (версия, `publishedAt`, DMG; коммитить) и обновляет запасной URL, имя DMG и версию
в `InstallClient.tsx`. JSON-LD, /download/, /changelog/, sitemap и llms.txt читают версию только из
`release.json` (`src/lib/release.ts`). Без сети сборка не падает. Живая страница `/install/` сама спрашивает GitHub API и качает свежий `Qeepl-*.dmg`
скрытым iframe; список «What is new» появляется, только если в описании релиза есть пункты.

Локальный просмотр: раздать `out/` под путём `/qeepl-landing/` (папка с симлинком
`qeepl-landing -> out`, `python3 -m http.server <порт>`). Порты 3000 и 8765 не занимать.

Выкладка: пуш в `main` запускает `.github/workflows/deploy.yml` (сборка и GitHub Pages). Pages на
бесплатном плане работает только у публичного репо.

## Поиск и ИИ-ассистенты

План и аудит: `docs/research/ai-search/`. Что устроено на сайте:
- Реестр страниц `src/lib/site-pages.ts` (путь, имя, строка для llms.txt, источники для даты). Новая
  индексируемая страница добавляется туда один раз: её подхватят sitemap, хлебные крошки и llms.txt.
- `pageMeta()` (`src/lib/page-meta.ts`): у каждой страницы свои title, description, canonical, og:url,
  Twitter и ссылка на llms.txt в `<head>`. Объекты openGraph/alternates в Next заменяются, а не сливаются.
- JSON-LD по страницам (`src/lib/structured-data.ts`, `<JsonLd>` в теле страницы): на главной WebSite,
  WebPage, Organization (3mpq Studio), SoftwareApplication и FAQPage; на остальных WebPage или TechArticle
  (docs) и BreadcrumbList; на /install/ ничего (noindex). FAQPage только на главной.
- `llms.txt` и `llms-full.txt` собирает `src/lib/llms.ts` из тех же источников. Строки про сервис багажа
  и «closed source» не писать без решения владельца.
- Даты в sitemap честные (`src/lib/page-dates.ts`): последний коммит источников страницы или дата релиза
  для страниц с версией. Поэтому в `deploy.yml` checkout с `fetch-depth: 0`; в мелком клоне дат нет.
- Ответы FAQ всегда в HTML: аккордеон прячет закрытые (`inert`, grid 0fr), но не размонтирует.
- Hero виден без JS: появление через CSS (`.hero-enter`), не через начальное состояние framer.
- Changelog: `npm run changelog` на маке, где есть `~/qeepl/docs/changelog.en.md` (на CI его нет),
  пишет `content/changelog.json`: первая фраза каждого пункта, без имён, внутренних инструментов и
  стоп-слов, даты из GitHub releases API. Запускать после выпусков с новыми пунктами и коммитить.
  `--verbose` показывает выброшенные пункты.

## Аналитика

По умолчанию выключена: ни скриптов, ни cookie-баннера, ни кнопки cookie. Включается переменными
репозитория `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` и/или `NEXT_PUBLIC_CLARITY_ID` (Settings → Variables), тогда
появляются баннер согласия и кнопка. Включили: обновить раздел «This website» в Privacy Policy.

## Факты и тексты

Писать только то, что есть в источниках: `~/qeepl/docs/00-overview.md`, `02-controls.md`, `06-mcp.md`,
`07-remote-protocol.md`, `08-telemetry.md`, `changelog.en.md`, `~/qeepl/AGENTS.md`, скилл `qeepl`.
- macOS 14 и новее, только Apple Silicon. Интерфейс на английском. Цен нет, «Free download».
- Почта поддержки: `support.email` в `content/copy.json` (подвал, FAQ, /install, Privacy, Terms, JSON-LD).
- Браузер, VS Code и перетаскивание файлов убраны из Qeepl в 0.4.198: на сайте их нет.
- Телеметрия = диагностика (`08-telemetry.md`): без заголовков окон, путей, буфера и клавиш, плюс имя мака.
- Без длинных тире. Стоп-слова: seamless, powerful, robust, cutting-edge, supercharge, unlock, leverage,
  next-gen, redefine, revolutionary, magical, AI-powered, premium, enterprise-grade, best-in-class.
- Заголовки в одно-два слова, подзаголовок не длиннее предложения.

## Картинки

- Иконки: `npm run seo:assets` режет favicon, apple-icon, PWA-иконки и знак для меню из
  `assets/qeepl-icon-1024.png` = `icon_512x512@2x.png` из `Qeepl.icns` приложения
  (`iconutil -c iconset /Applications/Qeepl.app/Contents/Resources/Qeepl.icns`). Скрипт вырезает сквиркл
  и убирает тень macOS: углы прозрачные на любом фоне. Иконка в приложении сменилась: повторить.
- `public/og-image.png` (1200×630): знак, «Every Agent in Sight», подзаголовок на тёмном фоне. Снят
  вручную в браузере (Nothing, 1200×630 @2x, затем уменьшен sharp). Меняется заголовок, переснять.
- `public/features/*.webp`: кадры How it works (`how-*`) и сетки фич (`feat-*`), 1536×1024 (3:2), webp q82.
  Это кадры настоящей записи hero (тестовая копия на Air поверх стандартных обоев macOS): стоп-кадры
  дублей или отдельные снимки окна копии, обрезанные до 3:2 вокруг нужного окна, без перерисовки.
  Исходники кадров в `qa.noindex/hero-v2/` (`s-*.png`, `cand/`, `crops/`), локально.

## Видео в hero

Монтаж в `video/` (Remotion 4, свой `package.json`, в корневой сборке не участвует). Дубли сняты
на Air 03.12.2026: окно тестовой копии Qeepl (свой `QEEPL_SUPPORT_DIR`, демо-проект магазина,
настоящий Claude Code) поверх стандартных обоев, захват 2880×1740 с настоящим курсором. Все движения,
ховеры и клики сделаны настоящим указателем (CGEvent), поэтому ховеры рисует сам Qeepl; на монтаже
никакого дорисованного курсора и вспышек. Исходники дублей `qa.noindex/tour/t*.mov` (HEVC, переменная
частота, локально); прокси для Remotion с постоянными 30 к/с в `video/public/footage/v2/` (в `.gitignore`):
```
for t in t1 t2 t3 t3b t5 t7 t8 t9; do ffmpeg -i qa.noindex/tour/$t.mov -vf fps=30 -c:v libx264 -preset faster \
  -crf 15 -pix_fmt yuv420p -g 15 -movflags +faststart -an video/public/footage/v2/$t.mp4; done
```
`video/src/timeline.ts` = куски дублей, скорость, главы и камера (ключи на часах дубля, z=1 весь кадр);
`Hero.tsx` = сборка кадра. Ролик ~2,5 мин, 1920×1160, главы выводятся `CHAPTERS` и переносятся
в `copy.json` → `hero.chapters` руками (секунды).
```
cd video && npm ci
npx remotion render Hero out/master.mp4 --jpeg-quality 95 --crf 12
ffmpeg -i out/master.mp4 -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart -an out/hero.mp4
ffmpeg -i out/master.mp4 -c:v libvpx-vp9 -b:v 0 -crf 43 -row-mt 1 -an out/hero.webm
```
Постер: первый кадр master → webp q80. Готовое копировать в `public/hero/`; для 2,5 мин предел ~15 МБ.
Переснять: тестовая копия только из своей копии приложения (`ditto` в `*.noindex`), не из
`/Applications`; закрывать по PID; содержимое только демо.
Копия должна быть 0.4.342 или новее: она пишет настройки в `<QEEPL_SUPPORT_DIR>/Defaults.plist`;
старые сборки писали в общий домен и портили настройки рабочего Qeepl.
Локально держим только исходники: дубли `qa.noindex/tour/t*.mov` (~400 МБ) и скрипты съёмки
`qa.noindex/rec-scripts/` (Swift-указатель и запись, сценарии дублей); прокси, `video/out` и
`video/node_modules` после выпуска удалены, восстанавливаются командами выше.

## Проверка перед выкладкой

- `npm run build` без ошибок.
- В `out/`: ответы FAQ в `index.html`, на каждой странице один `application/ld+json` (на /install/ ни
  одного), `FAQPage` только в `index.html`, есть `llms.txt` и `llms-full.txt`.
- `grep -ri corder src content public scripts` пусто.
- Скриншоты 1440 и 390 рядом с getcorder.com: та же композиция, ничего не прибито к краю, нет
  горизонтального скролла. Браузер только Nothing (MCP `nothing`, своя фоновая вкладка).
- Тяжёлое временное держать в `qa.noindex/` (в `.gitignore`), в конце задачи удалять отходы.
