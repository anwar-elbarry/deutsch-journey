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

Next.js 16 (App Router, server actions) · TypeScript · PostgreSQL on Supabase via [`postgres`](https://github.com/porsager/postgres) · AI via OpenRouter (`anthropic/claude-opus-5.5` by default, JSON-schema structured outputs) · plain CSS (light/dark). Made to be hosted on Vercel.

## Deploy on Vercel + Supabase

**1. Database (Supabase)**

1. Create a project on [supabase.com](https://supabase.com). Pick a region close to you, for example *Central EU (Frankfurt)*, and keep the database password.
2. Click **Connect** at the top of the project, open the **Transaction pooler** tab and copy the connection string. It looks like `postgresql://postgres.<project-ref>:[YOUR-PASSWORD]@aws-0-eu-central-1.pooler.supabase.com:6543/postgres`. Copy it exactly: depending on the project, the host can start with `aws-0-` or `aws-1-`.
3. Put your database password in place of `[YOUR-PASSWORD]`. If the password has special characters (`@`, `#`, `/`, `:` …), URL-encode them or choose a password with letters and digits only.

You don't need to create tables: the app creates them, with the plan and the starting tasks, on the first request. Row level security is turned on for every table with no policies, so Supabase's public Data API can't read the data (including a saved API key). The app itself connects as the database owner.

**2. App (Vercel)**

1. Import the GitHub repository on [vercel.com/new](https://vercel.com/new). The framework (Next.js) is detected automatically.
2. Under **Environment Variables**, add:
   - `DATABASE_URL`: the connection string from step 1 (**required**)
   - `APP_PASSWORD`: a password for the login screen (**required** on a public URL: it also protects the API key saved in the settings)
   - `APP_TIME_ZONE`: optional, default `Africa/Casablanca`
3. Deploy.
4. The functions run in Frankfurt (`fra1`, set in `vercel.json`), next to a Supabase project in *Central EU (Frankfurt)*. If you chose another Supabase region, change `regions` in `vercel.json` to the closest Vercel region: every page makes several database queries, and the distance between the two decides how fast pages load.

Then open the app, log in, and add your OpenRouter key and model under **Einstellungen → KI**.

**If the app shows a server error**, open `https://<your-app>.vercel.app/api/health`. It checks the database connection and says what to fix (variable missing, password placeholder left in, direct connection instead of the pooler, wrong password, paused project …), without showing the connection string. Remember that a change to an environment variable only applies after a **Redeploy** (Deployments → ⋯ → Redeploy).

**If pages never load** (the grey placeholder stays, while `/api/health` works), a database connection is probably stuck in the middle of a transaction and holds a lock. In Supabase, open the **SQL Editor** and look at the open transactions:

```sql
select pid, state, wait_event_type, now() - xact_start as open_for, left(query, 80) as query
from pg_stat_activity
where datname = current_database() and pid <> pg_backend_pid() and xact_start is not null
order by xact_start;
```

Then end the ones that are stuck (open for more than a minute, idle in a transaction or waiting for a lock):

```sql
select pid, pg_terminate_backend(pid)
from pg_stat_activity
where datname = current_database() and pid <> pg_backend_pid() and usename = 'postgres'
  and (state = 'idle in transaction' or wait_event_type = 'Lock')
  and now() - xact_start > interval '1 minute';
```

AI requests (writing correction, cards, drills, weekly review) can take a while with large models. Functions may run for up to 300 seconds (`maxDuration` in `src/app/(main)/layout.tsx`), which is the limit on Vercel's Hobby plan with fluid compute (the default for new projects).

## Run locally

Requires Node.js 20.9+ and a PostgreSQL database: your Supabase project, or a local Postgres.

```bash
npm install
cp .env.example .env   # set DATABASE_URL
npm run dev
```

Open http://localhost:3000. With a local database, a URL such as `postgresql://postgres:postgres@localhost:5432/deutsch` works (SSL is turned off automatically for `localhost`).

## API key storage

A key saved in the settings is stored as plain text in the `settings` table of your Supabase database. It is never sent back to the browser in full; the page only shows a masked hint. A key and model saved in the settings take priority over the environment variables below. If you prefer not to store the key in the database, leave it empty in the app and set `OPENROUTER_API_KEY` in Vercel instead.

## Environment variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | **Required.** Postgres connection string (Supabase transaction pooler, port 6543) |
| `APP_PASSWORD` | Enables a login screen with this password. Set it whenever the app is on the internet |
| `OPENROUTER_API_KEY` | OpenRouter key, used when no key is saved in the settings |
| `OPENROUTER_MODEL` | Model on OpenRouter, used when no model is chosen in the settings (default `anthropic/claude-opus-5.5`) |
| `OPENROUTER_BASE_URL` | Another OpenAI-compatible endpoint to send AI requests to (default `https://openrouter.ai/api/v1`) |
| `APP_TIME_ZONE` | Time zone for "today" (default `Africa/Casablanca`) |

## Roadmap

- Speaking practice (record, transcribe, correct)
- Goethe B1 writing exam simulator
- Application tracker (company shortlist, status pipeline, follow-ups)
- German interview simulator
- PWA with reminders

## Credits

- Body drawing on the Basics page: [Human body with blank labels](https://commons.wikimedia.org/wiki/File:Human_body_with_blank_labels.svg) by Šlomo, Wikimedia Commons, CC0 (public domain).
- Icons: [Lucide](https://lucide.dev) (ISC licence).
