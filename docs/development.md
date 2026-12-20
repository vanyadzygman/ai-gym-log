# Локальна розробка

## Що потрібно

- [Node.js](https://nodejs.org) 24 або новіший
- [pnpm](https://pnpm.io) 10: `npm install --global pnpm@10`
- [Docker Desktop](https://www.docker.com/products/docker-desktop), запущений
- Windows: команди `./scripts/*.sh` виконуються в Git Bash, він встановлюється разом із [Git](https://git-scm.com)

## Перший запуск

```bash
./scripts/setup.sh   # перевіряє інструменти, створює .env, встановлює залежності, збирає образи
./scripts/dev.sh     # піднімає базу, бекенд і фронтенд
```

Застосунок відкривається на http://localhost:5173, API доступний на тій самій адресі під `/api`. Зупинити — `Ctrl+C`.

Зміни у файлах підхоплюються одразу. Після зміни залежностей або конфігів (`package.json`, `vite.config.ts`) перезапустіть `./scripts/dev.sh`: він перебудує образи.

### Відкрити з телефона

Телефон і комп'ютер мають бути в одній мережі Wi-Fi. Дізнайтеся IP-адресу комп'ютера (`ipconfig` на Windows) і відкрийте `http://<IP>:5173`. Якщо сторінка не відкривається, дозвольте Docker у брандмауері.

## Команди

| Команда                                                  | Що робить                                                                                               |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `./scripts/setup.sh`                                     | готує оточення з нуля                                                                                   |
| `./scripts/dev.sh` або `pnpm dev`                        | запускає все з hot reload                                                                               |
| `./scripts/check.sh` або `pnpm check`                    | lint, форматування, типи, тести, збірка — те саме, що CI                                                |
| `./scripts/db-reset.sh`                                  | видаляє локальну базу й створює порожню                                                                 |
| `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` | окремі перевірки                                                                                        |
| `pnpm e2e`                                               | наскрізні тести в браузері                                                                              |
| `pnpm format`                                            | форматує всі файли                                                                                      |
| `pnpm --filter @gym-log/backend test`                    | тести одного пакета                                                                                     |
| `pnpm icons`                                             | малює PNG-іконки застосунку з `frontend/public/icon.svg`; потрібен той самий Chromium, що й для макетів |
| `pnpm mockups`                                           | перемальовує [макети](mockups/index.html); один раз перед цим — `pnpm exec playwright install chromium` |

## Змінні оточення

Лежать у `.env` (створюється з `.env.example`, у git не потрапляє): порти, доступ до локальної бази, секрет сесій, рівень логів. Якщо змінюєте `POSTGRES_PORT`, змініть порт і в `DATABASE_URL` та `TEST_DATABASE_URL`.

У продакшені змінні задаються у Vercel, а не в `.env`: `DATABASE_URL` (пулер Neon), `DATABASE_URL_UNPOOLED` (пряме підключення для міграцій) і `JWT_SECRET`. Як їх отримати — [deploy.md](deploy.md).

## База даних

Контейнер бекенду сам застосовує міграції й заповнює бібліотеку вправ.

Змінити схему: відредагуйте `backend/prisma/schema.prisma` і виконайте `pnpm --filter @gym-log/backend db:migrate`. Команда створить міграцію й оновить клієнт Prisma.

## Тести

- **Модульні й інтеграційні** — Vitest, файли `*.test.ts(x)` лежать поруч із кодом. Тести API працюють зі справжньою базою `gymlog_test`, яку створюють самі; потрібен лише запущений Postgres (`docker compose up -d --wait postgres`, `check.sh` робить це сам). Тести фронтенду перевіряють те, що бачить користувач.
- **Наскрізні (e2e)** — Playwright у `e2e/`, розмір екрана iPhone. `pnpm e2e` запускає їх у Chromium, `pnpm e2e:webkit` — у WebKit, рушії Safari. У CI працює WebKit в офіційному Docker-образі Playwright ([рішення 33](decisions.md)). `accessibility.spec.ts` проходить усі екрани з axe й перевіряє доступність. Перед першим запуском: `pnpm exec playwright install chromium webkit`.

## Git-хуки

Перед комітом lint-staged перевіряє змінені файли, а commitlint — [формат повідомлення](git-workflow.md). Хуки вмикаються самі після `pnpm install`.

## Часті проблеми

- **`port is already allocated`.** Порт зайнятий іншою програмою. Змініть `FRONTEND_PORT`, `BACKEND_PORT` або `POSTGRES_PORT` у `.env`.
- **`failed to connect to the docker API`.** Docker Desktop не запущено.
- **Docker Desktop на Windows падає з помилкою про `engine.sock`.** Таке трапляється, якщо його запустила програма з ізольованим доступом до файлів. Запустіть Docker Desktop вручну з меню «Пуск».
- **WebKit не запускається на Windows, «Host system is missing dependencies».** Його блокує Smart App Control. Користуйтеся `pnpm e2e`, WebKit перевірить CI.
- **Docker відповідає `500 Internal Server Error`, команди падають з `Resource temporarily unavailable`.** Імовірно, закінчилося місце на диску. Дані Docker можна перенести на інший диск: Docker Desktop → Settings → Resources → Advanced → Disk image location.
- **`An Application Control policy has blocked this file`.** Smart App Control у Windows блокує нативні модулі деяких свіжих версій пакетів. Тому `tsdown` закріплено на версії 0.23.9 (з Rolldown 1.4.0). Не оновлюйте його, доки нова версія не запускається.
- **`/usr/bin/env: 'bash\r'`.** Git перетворив кінці рядків. У репозиторії це виправляє `.gitattributes`; для старого клону виконайте `git add --renormalize .`.
