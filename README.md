# Gym Log

Мобільний вебзастосунок (PWA) для обліку силових тренувань за програмою full body: програма на тиждень, тренування з таймером відпочинку, календар і проста статистика.

> **Це експеримент з AI-розробки (vibe coding).** Весь код, тести, дизайн і документацію пише Claude через Claude Code; людина лише ставить вимоги й ухвалює рішення. Докладніше — [docs/about.md](docs/about.md).

## Статус

У розробці: затверджено [макети](docs/mockups/index.html), готовий каркас проєкту. Поточний прогрес — у [docs/plan.md](docs/plan.md).

| Головна                                          | Тренування                                    | Календар                                      |
| ------------------------------------------------ | --------------------------------------------- | --------------------------------------------- |
| ![Макет головного екрана](docs/mockups/home.png) | ![Макет тренування](docs/mockups/workout.png) | ![Макет календаря](docs/mockups/calendar.png) |

## Швидкий старт

Потрібні Node.js 24, pnpm 10 і запущений Docker Desktop. На Windows команди виконуються в Git Bash.

```bash
git clone https://github.com/vanyadzygman/ai-gym-log.git
cd ai-gym-log
./scripts/setup.sh
./scripts/dev.sh
```

Застосунок відкриється на http://localhost:5173. Подробиці та часті проблеми — у [docs/development.md](docs/development.md).

## Документація

Зміст усієї документації — [docs/README.md](docs/README.md).

## Ліцензія

[MIT](LICENSE)
