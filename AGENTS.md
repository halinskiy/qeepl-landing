# qeepl-landing

Лендинг Qeepl: статический сайт на GitHub Pages со своим доменом https://qeepl.app (с 29.12.2026; www и старый
адрес https://halinskiy.github.io/qeepl-landing/ GitHub перенаправляет на домен).
Вёрстка, отступы, анимации и компоненты взяты один в один с лендинга getcorder.com (того же автора),
тексты, картинки и иконки свои. Тема только тёмная (решение заказчика), акцент синий `#2f6fdb`.

## Новая главная (с 30.12.2026)

Главная и страницы нового дизайна (`/changelog/`, `/download/`, `/install/`, `/docs/quick-start/`, `/docs/mcp/`,
`/docs/features/`, `/privacy-policy/`, `/terms/`, 404) это статический сайт в `landing/`: светлая основа, тёмные
секции `#232323`, шрифты Geist и Geist Mono, шапка 3 (варианты 1-5 только по `?header=N`), тёмный подвал.
`landing/` теперь исходник, а не готовая копия: `partials/` (одна шапка, один подвал, холст), `render/`
(страницы и метаданные из `content/`), `build.mjs`. Правки сайта делаются прямо здесь, это и есть прод.
`postbuild` (`scripts/overlay-landing.mjs`) после `next build` собирает `landing/` с `content/` во временную папку
и кладёт поверх `out/` (плюс копия 404 в `/404/`). Next.js по-прежнему собирает остальные `/docs/*`, llms.txt,
sitemap, иконки и og-image. Быстрая проверка без Next: `node landing/build.mjs /tmp/q --content content`
и `python3 -m http.server -d /tmp/q`. Согласие на cookie общее: `localStorage qeepl_consent`, Clarity
`1011jrtspci` только после Accept.

Холст «Try Qeepl» (`workspace.js`, `workspace.css`, `partials/workspace.html`): 63 окна-картинки 760x520 в сетке
9x7 (шаг 764x524), в середине 15 живых окон, вокруг 48 спящих (`media/sleep/zNN.webp`, при выборе `zNN-awake`).
Заметка «Release 1.5» раскрыта с вопросом до ответа; повторный клик по окну возвращает вид конца вступления (`home()`);
картинка из запроса Mobile checkout открывается диалогом, вырастая из миниатюры; низ секции растворяется в фон.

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

С 29.12.2026 сайт на домене qeepl.app в корне: `BASE_PATH = ""` в `next.config.ts`, `SITE_ORIGIN` в
`src/lib/base-path.ts`, файл `public/CNAME`. DNS домена в Cloudflare (аккаунт empqwork, регистратор Porkbun):
`qeepl.app` и `www` CNAME на `halinskiy.github.io`, без прокси (иначе GitHub не выпустит сертификат).
Там же две записи подтверждения для поиска, не удалять: TXT `google-site-verification=…` на корне
(Google Search Console, ресурс-домен qeepl.app, Google-аккаунт hegona3) и CNAME `cba69b547eb32af805490876ca89322d`
на `verify.bing.com` без прокси (Bing Webmaster, вход через тот же Google). Sitemap отправлен в обе консоли 30.12.2026.
Обычные `<a href>`, `<img src>`, иконки и манифест всё равно оборачивать в `withBase()`.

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

Если сборка падает в `next/font` с `Cannot read properties of null (reading '1')`, это испорченный кэш:
`rm -rf .next` и собрать снова (24.12.2026).

Локальный просмотр: раздать `out/` из корня (`python3 -m http.server <порт> -d out`). Порты 3000 и 8765 не занимать.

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
- Changelog: `content/changelog.json` пишет `scripts/build-changelog.mjs <путь к changelog.en.md>`: первая фраза
  каждого пункта, без имён, внутренних инструментов и стоп-слов, даты из GitHub releases API. Запускает его выпуск
  Qeepl: `release.sh` в `halinskiy/qeepl-src` последним шагом зовёт `scripts/update-site.sh`, тот пушит сюда версию и
  changelog. Руками: `scripts/update-site.sh [версия]` из qeepl-src. `npm run changelog` без пути берёт `~/qeepl`,
  это старая копия (кончается на 0.4.326): страницу изменений ею не перезаписывать.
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
- `public/og-image.png` (1200×630): светлая карточка, слева знак, «Agent terminals, one canvas.» и строка про
  Claude Code и Codex, справа тёмный холст с окнами из hero. Исходник `assets/og-card.html`, снимок при вьюпорте
  1200×630. После новой картинки поднять `?v=` в `landing/render/metadata.mjs`, `landing/index.html` и `src/lib/page-meta.ts`.
- Окна холста hero (`landing/media/*.webp`, спящие `z00…`): сцены и генераторы в `assets/canvas/`. Окно с красной рамкой после съёмки прогнать через
  `assets/canvas/fix_corners.py`: в снимке рамка у углов толще на пиксель и ступенькой (02.01.2027).
  `make_sleepers.py` и `make_active.py` пишут JSON сцен (`scenes/`, `active/`, раскладка `sleepers.json`),
  картинки из них снимает настоящий рендерер окон Qeepl (gap 16, шрифт 13, кадр 760×520).
- `public/features/*.webp`: кадры How it works (`how-*`) и сетки фич (`feat-*`), 1536×1024 (3:2), webp q82.
  Это кадры настоящей съёмки hero 24.12.2026 (тестовая копия на Air): стоп-кадры дублей и два снимка
  окна копии с мини-картой. Окно шире 3:2, поэтому сверху (у how-1/how-2 и снизу) обои продолжены
  размытыми крайними строками; интерфейс не перерисован. Собирает `qa.noindex/rec-scripts3/mkstills.sh`
  из `qa.noindex/tour3/stills/*.png` (локально). `feat-two-macs` и `feat-ssh` из прошлой съёмки.

## Видео в hero

Монтаж в `video/` (Remotion 4, свой `package.json`, в корневой сборке не участвует). Ролик 139 с,
1920×1160, 10 сцен, по сцене на функцию; у каждой подпись (заголовок и строка), что она показывает.

Съёмка 24.12.2026 на Air: окно тестовой копии Qeepl (свой `QEEPL_SUPPORT_DIR`, демо-магазин в
`/tmp/shop`, настоящий Claude Code) поверх стандартных обоев, захват окна 2880×1740 без курсора.
Камеру ставит сам Qeepl до начала дубля (IPC `goto`), поэтому на монтаже кадр неподвижен: ни
зума, ни панорам. Все наведения и клики сделаны настоящим указателем (CGEvent), ховеры рисует сам
Qeepl. Указатель в кадре дорисован стандартной стрелкой macOS (`@remotion/mac-cursors`) ровно по
записанному пути настоящего указателя: `video/tools/trace.mjs` берёт `qa.noindex/tour3/trace.log` и
логи дублей и пишет `video/src/trace.json`. Колец, вспышек и придуманных движений нет.

Дубли `qa.noindex/tour3/s1..s10.mov` (+ `.log`, локально, ~105 МБ):
s1 семь агентов на общем виде, s2 терминал через Option и плюс, s3 задача Claude рядом с тестами,
s4 заметка и пристыковка ручкой на шве, s5 план в заметке, s6 ответ на опрос кликом, s7 агент
открывает терминал под собой (MCP) и собирает, s8 Lock Window и пробуждение правым кликом,
s10 перетаскивание в свободную клетку, s9 отдаление и двойной клик по заголовку.
Сценарии съёмки в `qa.noindex/rec-scripts3/` (`film.py` = сцены, `pup.py`/`puppet.swift` = указатель,
`tourrec.swift` = запись окна, `ocrfind.swift` = поиск кнопок по тексту, `mkshop.sh` = демо-магазин).

Прокси для Remotion (30 к/с, постоянная частота) в `video/public/footage/v3/` (в `.gitignore`):
```
for n in s1 s2 s3 s4 s5 s6 s7 s8 s9 s10; do ffmpeg -i qa.noindex/tour3/$n.mov \
  -vf "fps=30,scale=1920:1160:flags=lanczos,format=yuv420p" -c:v libx264 -preset medium -crf 12 -g 30 \
  -an video/public/footage/v3/$n.mp4; done
```
`video/src/timeline.ts` = сцены: дубль, подпись, куски `[from, to, rate]` на часах дубля. Скорость 1×,
пока двигается указатель или анимирует Qeepl; паузы между шагами быстрее без пометки; работа агента
быстрее с чипом «N×» на подписи (`chip`). Сцены сходятся наплывом 0,4 с. `Hero.tsx` = кадр, указатель,
подписи (IBM Plex Sans из `video/public/fonts`). Главы `CHAPTERS` переносятся в `copy.json` →
`hero.chapters` руками, отрезки общего вида в `HeroSightContext.tsx` (`OVERVIEW_*`, `PULL_OUT_AT`,
`FLY_IN_AT`) тоже.
```
cd video && npm ci && node tools/trace.mjs
npx remotion render Hero out/master.mp4 --jpeg-quality 95 --crf 12
ffmpeg -i out/master.mp4 -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart -an out/hero.mp4
ffmpeg -i out/master.mp4 -c:v libvpx-vp9 -b:v 0 -crf 43 -row-mt 1 -an out/hero.webm
```
Постер: первый кадр master → webp q80. Готовое копировать в `public/hero/` (сейчас mp4 5 МБ, webm 3,9 МБ).
Переснять: тестовая копия только из своей копии приложения (`ditto` в `*.noindex`), не из
`/Applications`; закрывать по PID; содержимое только демо, без имён профилей и домашних путей.
Копия 0.4.342 или новее (пишет настройки в `<QEEPL_SUPPORT_DIR>/Defaults.plist`).
Системные окна согласия на Air не нажимать: сценарий обходит их (`clear()` в `film.py`).
Прокси, `video/out` и `video/node_modules` после выпуска удалены, восстанавливаются командами выше.

## Проверка перед выкладкой

- `npm run build` без ошибок.
- В `out/`: ответы FAQ в `index.html`, на каждой странице один `application/ld+json` (на /install/ ни
  одного), `FAQPage` только в `index.html`, есть `llms.txt` и `llms-full.txt`.
- `grep -ri corder src content public scripts` пусто.
- Скриншоты 1440 и 390 рядом с getcorder.com: та же композиция, ничего не прибито к краю, нет
  горизонтального скролла. Браузер только Nothing (MCP `nothing`, своя фоновая вкладка).
- Тяжёлое временное держать в `qa.noindex/` (в `.gitignore`), в конце задачи удалять отходы.
