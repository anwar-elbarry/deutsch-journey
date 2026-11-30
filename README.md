# Deutsch Journey

A personal web app to plan and track my path from German A1 to an Ausbildung in Germany (start August 2028).

## Features

- **Übersicht (dashboard):** countdowns to the B1 exam, B2 exam and Ausbildung start; today's study time vs goal; study streak; last 7 days chart; next checkpoint and tasks due soon.
- **Nicos Weg tracker:** log lessons with one click, see your pace and the projected finish date compared with your target ("12 days ahead / behind").
- **Heute (today):** the weekly study plan from the research report (about 27 h a week). Each block has a suggested duration, the weekdays it appears on and an optional period, so the plan changes by day (speaking partner Tue/Thu/Sat, light Sunday) and by phase (15 Nicos Weg lessons a week until the course ends in mid-March, then B2 grammar alongside B1 mock exams until the B1 exam on 3–4 May 2027, then B2 with weekly mocks from June for the Goethe B2 exam on 7–8 July 2027). You log the minutes you actually spent; a weekly table compares suggested and logged time per activity.
- **Timer:** Pomodoro (25/5) or stopwatch by category (Nicos Weg, grammar, Anki, writing, listening, speaking, maths, IT…), plus manual entries.
- **Aufgaben (tasks):** the full plan (7 phases, 44 tasks and checkpoints from Dec 2026 to Aug 2028), with your own tasks on top.
- **Schreiben (writing):** write a short German text, get it corrected by an AI model (Claude via OpenRouter by default) with explanations, a CEFR estimate and a more natural version. Mistakes are tracked by type (articles, cases, word order…) and new words are collected into an Anki-ready CSV.
- **Vokabeln (vocabulary trainer):** typed flashcards in two directions, each with its own spaced-repetition schedule (a simplified SM-2, like Anki):
  - German shown → type the English meaning;
  - English + Arabic shown → type the German word, with the article for nouns.

  The app checks the answer itself: a small typo counts as "almost", a missing or wrong article is wrong, and "I was right" overrides the result. Cards come from four sources you choose between: a topic or lesson title, your own word list (in any language), your corrected texts, or by hand. AI suggestions arrive as a preview where you tick, edit and save only what you want. Swipe, Enter or → moves to the next card; German words can be read aloud by the browser.
- **Übungen (mistake drills):** pick a mistake type (your most frequent one is preselected) and the AI writes ten gap-fill sentences around the mistakes you actually made. Answers are checked by the app, with the rule and an explanation for each item.
- **Rückblick (weekly review):** your last seven days in numbers (study time against the weekly target, Nicos Weg lessons, tasks, texts, vocabulary reviews, drill scores, top mistakes). An AI coach turns them into a short summary and three concrete actions, each of which becomes a task with one click.
- **Einstellungen (settings):** exam dates, daily goal, Nicos Weg target, level and explanation language. The OpenRouter API key and the AI model are also set here: the key is checked with OpenRouter before it's saved, and the model is picked from OpenRouter's live list with prices.

The interface comes in two languages, chosen in the settings: simple German with English hints (the default, for daily immersion) or English. All interface texts live in `src/lib/i18n.ts`.

## Stack

Next.js 16 (App Router, server actions) · TypeScript · SQLite via Node's built-in `node:sqlite` (no native dependencies) · AI via OpenRouter (`anthropic/claude-opus-5.5` by default, JSON-schema structured outputs) or the Anthropic TypeScript SDK · plain CSS (light/dark).

## Run locally

Requires **Node.js 22.13+**.

```bash
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:3000. The database is created automatically in `data/app.db` and seeded with the plan. For the writing correction, add your OpenRouter key under **Einstellungen → KI** (or set `OPENROUTER_API_KEY` in `.env`).

## Deploy on a VPS (Docker)

```bash
cp .env.example .env   # set APP_PASSWORD
docker compose up -d --build
```

The app listens on port 3000; put it behind a reverse proxy (Caddy / Nginx) with HTTPS. Data is stored in `./data` on the host. **Set `APP_PASSWORD`** when the app is reachable from the internet: it enables the login screen, which also protects the API key saved in the settings.

## API key storage

A key saved in the settings is stored as plain text in the SQLite file (`data/app.db`, not committed to git). It is never sent back to the browser in full; the page only shows a masked hint. A key and model saved in the settings take priority over the environment variables below.

## Environment variables

All optional.

| Variable | Purpose |
|---|---|
| `OPENROUTER_API_KEY` | OpenRouter key, used when no key is saved in the settings |
| `OPENROUTER_MODEL` | Model on OpenRouter, used when no model is chosen in the settings (default `anthropic/claude-opus-5.5`) |
| `OPENROUTER_BASE_URL` | Another OpenAI-compatible endpoint to send AI requests to (default `https://openrouter.ai/api/v1`) |
| `ANTHROPIC_API_KEY` | Alternative to OpenRouter: direct Anthropic API key (used only if `OPENROUTER_API_KEY` is empty) |
| `APP_PASSWORD` | Enables a login screen with this password (leave empty for local use) |
| `DATABASE_PATH` | SQLite file location (default `./data/app.db`) |
| `APP_TIME_ZONE` | Time zone for "today" (default `Africa/Casablanca`) |

## Roadmap

- Speaking practice (record, transcribe, correct)
- Goethe B1 writing exam simulator
- Application tracker (company shortlist, status pipeline, follow-ups)
- German interview simulator
- PWA with reminders
