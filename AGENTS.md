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

- `content/copy.json`: все тексты страницы, меню, FAQ, футер. Правка текста = правка этого файла.
- `src/app/`: `layout.tsx` (meta, OG, JSON-LD), страницы `/`, `/install/`, `/privacy-policy/`, `/terms/`,
  `manifest.ts`, `robots.ts`, `sitemap.ts`.
- `src/components/sections/`: секции главной по порядку из `src/app/page.tsx`.
- `src/components/hero/HeroVideo.*`: запись настоящего Qeepl в hero (`public/hero/hero.webm`, `hero.mp4`,
  постер `hero-poster.webp` = первый кадр). Видео грузится и играет только из скрипта: при reduced motion
  остаётся постер, вне экрана пауза. Класс рамки `.hero-library-demo` общий с окном How it works (морф).
  `HeroSightContext.tsx` красит слово Sight, пока в кадре весь холст (секунды в константах файла),
  клик по слову или видео перематывает к влёту в терминал или к отъезду.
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

`sync-qeepl-version.mjs` берёт `releases/latest` из публичного `halinskiy/qeepl-updates` и обновляет
запасной URL, имя DMG и версию в `InstallClient.tsx` и `softwareVersion` в `layout.tsx`. Без сети
сборка не падает. Живая страница `/install/` сама спрашивает GitHub API и качает свежий `Qeepl-*.dmg`
скрытым iframe; список «What is new» появляется, только если в описании релиза есть пункты.

Локальный просмотр: раздать `out/` под путём `/qeepl-landing/` (папка с симлинком
`qeepl-landing -> out`, `python3 -m http.server <порт>`). Порты 3000 и 8765 не занимать.

Выкладка: пуш в `main` запускает `.github/workflows/deploy.yml` (сборка и GitHub Pages). Pages на
бесплатном плане работает только у публичного репо.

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
  Генерируются через Codex по заданию на каждую картинку:
  ```
  codex exec -c approval_policy=never --sandbox workspace-write \
    -i ref1.png -i ref2.png < qa.noindex/codex-tasks/<имя>.md
  ```
  Задание читать из stdin: `-i` съедает следующий аргумент, и строка-промпт после него теряется.
  В задании: сцена, что видно, размер 3:2, стиль (настоящий интерфейс Qeepl, тёмные окна на светлом
  холсте), куда положить PNG (Codex сохраняет в `~/.codex/generated_images/<session>/`, просить
  копировать в `qa.noindex/`). Референсы: скриншоты настоящего Qeepl без личного (переписки, имена,
  токены). Потом PNG → webp через sharp в `public/features/`.
- Локально, не в репо: исходные PNG фич в `qa.noindex/features-png/` (источник для пережатия),
  задания в `qa.noindex/codex-tasks/`, кадры сравнения с getcorder.com в `qa.noindex/shots/` и `ref/`.

## Видео в hero

Монтаж в `video/` (Remotion 4, свой `package.json`, в корневой сборке не участвует). Исходники записей
в `video/public/footage/{a,c,d}.mp4` (в `.gitignore`): окно тестовой копии Qeepl на Air (свой
`QEEPL_SUPPORT_DIR`, демо-проект магазина, настоящий Claude Code в простом виде), захват 2880×1740.
`video/src/timeline.ts` = куски дублей, скорость, камера и курсор; `Hero.tsx` = сборка кадра.
Видео начинается и кончается общим планом, поэтому петля без шва.
```
cd video && npm ci
npx remotion render Hero out/master.mp4 --codec=h264 --crf=12
ffmpeg -i out/master.mp4 -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart -an out/hero.mp4
ffmpeg -i out/master.mp4 -c:v libvpx-vp9 -b:v 0 -crf 40 -row-mt 1 -an out/hero.webm
```
Постер: первый кадр master → webp q80 через sharp. Готовое копировать в `public/hero/`, предел ~6 МБ.
Переснять: тестовая копия только из своей копии приложения (`ditto` в `*.noindex`), не из
`/Applications`; закрывать по PID; содержимое только демо.

## Проверка перед выкладкой

- `npm run build` без ошибок.
- `grep -ri corder src content public scripts` пусто.
- Скриншоты 1440 и 390 рядом с getcorder.com: та же композиция, ничего не прибито к краю, нет
  горизонтального скролла. Браузер только Nothing (MCP `nothing`, своя фоновая вкладка).
- Тяжёлое временное держать в `qa.noindex/` (в `.gitignore`), в конце задачи удалять отходы.
