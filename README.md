# Deutsch Journey

A personal web app to plan and track my path from German A1 to an Ausbildung in Germany (start August 2028).

## Features

- **Übersicht (dashboard):** countdowns to the B1 exam, B2 exam and Ausbildung start; today's study time vs goal; study streak; last 7 days chart; next checkpoint and tasks due soon.
- **Nicos Weg tracker:** log lessons with one click, see your pace and the projected finish date compared with your target ("12 days ahead / behind").
- **Heute (today):** the daily study schedule as time blocks. Ticking a block logs its time automatically.
- **Timer:** Pomodoro (25/5) or stopwatch by category (Nicos Weg, grammar, Anki, writing, listening, speaking, maths, IT…), plus manual entries.
- **Aufgaben (tasks):** the full plan (7 phases, 44 tasks and checkpoints from Dec 2026 to Aug 2028), with your own tasks on top.
- **Schreiben (writing):** write a short German text, get it corrected by an AI model (Claude via OpenRouter by default) with explanations, a CEFR estimate and a more natural version. Mistakes are tracked by type (articles, cases, word order…) and new words are collected into an Anki-ready CSV.
- **Einstellungen (settings):** exam dates, daily goal, Nicos Weg target, level and explanation language.

The interface is in simple German (with English hints) for daily immersion.

## Stack

Next.js 16 (App Router, server actions) · TypeScript · SQLite via Node's built-in `node:sqlite` (no native dependencies) · AI via OpenRouter (`anthropic/claude-opus-5.5` by default, JSON-schema structured outputs) or the Anthropic TypeScript SDK · plain CSS (light/dark).

## Run locally

Requires **Node.js 22.13+**.

```bash
npm install
cp .env.example .env   # add your OPENROUTER_API_KEY for the writing correction
npm run dev
```

Open http://localhost:3000. The database is created automatically in `data/app.db` and seeded with the plan.

## Deploy on a VPS (Docker)

```bash
cp .env.example .env   # set OPENROUTER_API_KEY and APP_PASSWORD
docker compose up -d --build
```

The app listens on port 3000; put it behind a reverse proxy (Caddy / Nginx) with HTTPS. Data is stored in `./data` on the host. **Set `APP_PASSWORD`** when the app is reachable from the internet: it enables the login screen.

## Environment variables

| Variable | Purpose |
|---|---|
| `OPENROUTER_API_KEY` | OpenRouter key for the writing correction (optional; the rest of the app works without it) |
| `OPENROUTER_MODEL` | Model on OpenRouter, default `anthropic/claude-opus-5.5` (cheaper: `anthropic/claude-sonnet-5.5`, `anthropic/claude-haiku-5.5`) |
| `ANTHROPIC_API_KEY` | Alternative to OpenRouter: direct Anthropic API key (used only if `OPENROUTER_API_KEY` is empty) |
| `APP_PASSWORD` | Enables a login screen with this password (leave empty for local use) |
| `DATABASE_PATH` | SQLite file location (default `./data/app.db`) |
| `APP_TIME_ZONE` | Time zone for "today" (default `Africa/Casablanca`) |

## Roadmap

- AI weekly review and task suggestions based on the actual pace
- Application tracker (company shortlist, status pipeline, follow-ups)
- German interview simulator
- PWA with reminders
