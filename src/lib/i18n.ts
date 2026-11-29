// Interface texts in German (with English hints, for immersion) and in English.
// Shared by server and client components.

export type Lang = "de" | "en";

export function toLang(value: string | undefined | null): Lang {
  return value === "en" ? "en" : "de";
}

const M = {
  // ---- navigation ----
  "nav.dashboard": { de: "Übersicht", en: "Dashboard" },
  "nav.today": { de: "Heute", en: "Today" },
  "nav.timer": { de: "Timer", en: "Timer" },
  "nav.writing": { de: "Schreiben", en: "Writing" },
  "nav.tasks": { de: "Aufgaben", en: "Tasks" },
  "nav.settings": { de: "Einstellungen", en: "Settings" },
  "nav.logout": { de: "Abmelden (log out)", en: "Log out" },

  // ---- common ----
  "common.save": { de: "Speichern", en: "Save" },
  "common.add": { de: "Hinzufügen", en: "Add" },
  "common.today": { de: "Heute", en: "Today" },
  "common.category": { de: "Kategorie", en: "Category" },
  "common.delete": { de: "Löschen", en: "Delete" },
  "common.optional": { de: "optional", en: "optional" },
  "common.saved": { de: "Gespeichert (saved).", en: "Saved." },

  // ---- login ----
  "login.prompt": { de: "Passwort eingeben (enter your password)", en: "Enter your password" },
  "login.password": { de: "Passwort", en: "Password" },
  "login.submit": { de: "Einloggen", en: "Log in" },
  "login.wrong": { de: "Falsches Passwort (wrong password).", en: "Wrong password." },

  // ---- dashboard ----
  "dash.hello": { de: "Hallo! 👋", en: "Hello! 👋" },
  "dash.b1": { de: "B1-Prüfung", en: "B1 exam" },
  "dash.b2": { de: "B2-Prüfung", en: "B2 exam" },
  "dash.ausbildung": { de: "Ausbildung", en: "Ausbildung" },
  "dash.daysUntil": { de: "Tage · {date}", en: "days · {date}" },
  "dash.since": { de: "seit {date}", en: "since {date}" },
  "dash.streak": { de: "Streak 🔥", en: "Streak 🔥" },
  "dash.streakSub": { de: "Tage mit ≥ {min} min · {hours} h gesamt", en: "days with ≥ {min} min · {hours} h in total" },
  "dash.today": { de: "Heute (today)", en: "Today" },
  "dash.planProgress": { de: "Tagesplan: {done} / {total} Blöcke erledigt", en: "Daily plan: {done} / {total} blocks done" },
  "dash.open": { de: "öffnen →", en: "open →" },
  "dash.lessons": { de: "Lektionen", en: "lessons" },
  "dash.noData": { de: "noch keine Daten", en: "no data yet" },
  "dash.ahead": { de: "{n} Tage voraus", en: "{n} days ahead" },
  "dash.behind": { de: "{n} Tage hinterher", en: "{n} days behind" },
  "dash.pace": { de: "Tempo: {pace}/Tag · nötig: {needed}/Tag bis {date}", en: "Pace: {pace}/day · needed: {needed}/day until {date}" },
  "dash.forecast": { de: "Prognose: fertig am {date}", en: "Forecast: finished on {date}" },
  "dash.last7": { de: "Letzte 7 Tage (German)", en: "Last 7 days (German)" },
  "dash.nextSteps": { de: "Nächste Schritte (next steps)", en: "Next steps" },
  "dash.nextCheckpoint": { de: "Nächster Checkpoint", en: "Next checkpoint" },
  "dash.dueSoon": { de: "Fällig in 14 Tagen (due soon)", en: "Due in the next 14 days" },
  "dash.nothingDue": { de: "Nichts fällig. 🎉", en: "Nothing due. 🎉" },
  "dash.allTasks": { de: "Alle Aufgaben →", en: "All tasks →" },
  "dash.plan": { de: "Plan", en: "Plan" },

  // ---- Nicos Weg buttons ----
  "lesson.add1": { de: "+ 1 Lektion", en: "+ 1 lesson" },
  "lesson.today": { de: "heute: {n}", en: "today: {n}" },
  "lesson.undo": { de: "Eine Lektion zurücknehmen", en: "Undo one lesson" },

  // ---- today ----
  "today.head": {
    de: "{done}/{total} Blöcke ({pct}%) · {minutes} / {goal} Deutsch",
    en: "{done}/{total} blocks ({pct}%) · {minutes} / {goal} of German",
  },
  "today.plan": { de: "Tagesplan (daily plan)", en: "Daily plan" },
  "today.addBlock": { de: "+ Block hinzufügen (add a block)", en: "+ Add a block" },
  "today.start": { de: "Start", en: "Start" },
  "today.end": { de: "Ende", en: "End" },
  "today.activity": { de: "Aktivität", en: "Activity" },
  "today.activityExample": { de: "z. B. Podcast", en: "e.g. podcast" },
  "today.detail": { de: "Detail", en: "Detail" },
  "today.logged": { de: "Heute gelernt (logged today)", en: "Logged today" },
  "today.empty": {
    de: "Noch nichts. Start the timer, or tick a block on the left to log its time automatically.",
    en: "Nothing yet. Start the timer, or tick a block on the left to log its time automatically.",
  },
  "today.tip": {
    de: "Tip: Saturday = review the week, Sunday = rest. A day counts for your streak with ≥ {min} min of German.",
    en: "Tip: Saturday = review the week, Sunday = rest. A day counts for your streak with ≥ {min} min of German.",
  },
  "today.markDone": { de: "Als erledigt markieren", en: "Mark as done" },
  "today.markNotDone": { de: "Als nicht erledigt markieren", en: "Mark as not done" },
  "today.deleteBlock": { de: "Block aus dem Tagesplan löschen", en: "Delete this block from the daily plan" },
  "today.confirmDeleteBlock": { de: "„{name}“ aus dem Tagesplan löschen?", en: "Delete “{name}” from your daily plan?" },

  // ---- timer ----
  "timer.subtitle": {
    de: "Track your study time by category. Pomodoro: 25 min focus, 5 min break.",
    en: "Track your study time by category. Pomodoro: 25 min focus, 5 min break.",
  },
  "timer.manual": { de: "Manuell eintragen (log manually)", en: "Log manually" },
  "timer.minutes": { de: "Minuten", en: "Minutes" },
  "timer.note": { de: "Notiz", en: "Note" },
  "timer.noteExample": { de: "optional, z. B. Lektion 12–14", en: "optional, e.g. lessons 12–14" },
  "timer.log": { de: "Eintragen", en: "Log it" },
  "timer.noEntries": { de: "Noch keine Einträge.", en: "No entries yet." },
  "timer.break": { de: "☕ Pause", en: "☕ Break" },
  "timer.breakTitle": { de: "Pause", en: "Break" },
  "timer.pomodoro": { de: "Pomodoro", en: "Pomodoro" },
  "timer.stopwatch": { de: "Stoppuhr", en: "Stopwatch" },
  "timer.start": { de: "Start", en: "Start" },
  "timer.pause": { de: "Pause", en: "Pause" },
  "timer.resume": { de: "Weiter", en: "Resume" },
  "timer.stopSave": { de: "Stopp & speichern", en: "Stop & save" },
  "timer.reset": { de: "Reset", en: "Reset" },
  "timer.savedMsg": { de: "✓ {minutes} min {label} gespeichert.", en: "✓ {minutes} min of {label} saved." },
  "timer.tooShort": { de: "Less than 1 minute — not saved.", en: "Less than 1 minute — not saved." },
  "timer.breakOver": { de: "Pause vorbei! Ready for the next Pomodoro.", en: "Break over! Ready for the next Pomodoro." },
  "timer.locked": { de: "Stop the timer to change category or mode.", en: "Stop the timer to change category or mode." },

  // ---- tasks ----
  "tasks.done": { de: "{done}/{total} erledigt", en: "{done}/{total} done" },
  "tasks.showDone": { de: "Erledigte anzeigen (show done)", en: "Show done tasks" },
  "tasks.hideDone": { de: "Erledigte ausblenden", en: "Hide done tasks" },
  "tasks.new": { de: "Neue Aufgabe (new task)", en: "New task" },
  "tasks.title": { de: "Titel", en: "Title" },
  "tasks.titleExample": { de: "z. B. Goethe B1 Modellsatz 2 machen", en: "e.g. do Goethe B1 practice test 2" },
  "tasks.phase": { de: "Phase", en: "Phase" },
  "tasks.due": { de: "Fällig am (due)", en: "Due date" },
  "tasks.current": { de: "aktuell", en: "current" },
  "tasks.allDone": { de: "Alles erledigt! 🎉", en: "All done! 🎉" },
  "tasks.none": { de: "Keine Aufgaben.", en: "No tasks." },
  "tasks.noPhase": { de: "Ohne Phase", en: "No phase" },
  "tasks.inProgress": { de: "in Arbeit", en: "in progress" },
  "tasks.overdue": { de: "überfällig", en: "overdue" },
  "tasks.markInProgress": { de: "Als „in Arbeit“ markieren", en: "Mark as in progress" },
  "tasks.backToTodo": { de: "Zurück zu „offen“", en: "Back to to-do" },
  "tasks.confirmDelete": { de: "„{name}“ löschen?", en: "Delete “{name}”?" },

  // ---- writing ----
  "write.subtitle": {
    de: "Write 5–10 sentences every day. The AI corrects them, explains your mistakes in {language} and tracks which errors you make most.",
    en: "Write 5–10 sentences every day. The AI corrects them, explains your mistakes in {language} and tracks which errors you make most.",
  },
  "write.noKey": { de: "No API key yet. Add your OpenRouter key in", en: "No API key yet. Add your OpenRouter key in" },
  "write.noKeyEnd": { de: "to enable corrections.", en: "to enable corrections." },
  "write.newText": { de: "Neuer Text", en: "New text" },
  "write.correction": { de: "Korrektur", en: "Correction" },
  "write.topicLabel": { de: "Thema: {topic}", en: "Topic: {topic}" },
  "write.yourText": { de: "Dein Text", en: "Your text" },
  "write.corrected": { de: "Korrigiert", en: "Corrected" },
  "write.natural": { de: "Natürlicher (more natural)", en: "More natural" },
  "write.mistakes": { de: "Fehler ({n})", en: "Mistakes ({n})" },
  "write.noMistakes": { de: "Keine Fehler. Super! 🎉", en: "No mistakes. Great! 🎉" },
  "write.topMistakes": { de: "Deine häufigsten Fehler (30 Tage)", en: "Your most common mistakes (30 days)" },
  "write.topMistakesEmpty": {
    de: "No data yet. Your top mistake types will appear here.",
    en: "No data yet. Your top mistake types will appear here.",
  },
  "write.topMistakesTip": {
    de: "Focus your grammar time this week on the top one.",
    en: "Focus your grammar time this week on the top one.",
  },
  "write.vocab": { de: "Wortschatz (vocabulary)", en: "Vocabulary" },
  "write.words": { de: "{n} Wörter", en: "{n} words" },
  "write.vocabHint": {
    de: "New words from your corrections, ready to import into Anki (File → Import).",
    en: "New words from your corrections, ready to import into Anki (File → Import).",
  },
  "write.download": { de: "⬇ Anki-CSV herunterladen", en: "⬇ Download Anki CSV" },
  "write.history": { de: "Verlauf (history)", en: "History" },
  "write.noTexts": { de: "Noch keine Texte.", en: "No texts yet." },
  "write.topic": { de: "Thema (topic)", en: "Topic" },
  "write.anotherTopic": { de: "Anderes Thema", en: "Another topic" },
  "write.text": { de: "Text", en: "Text" },
  "write.correcting": { de: "Wird korrigiert …", en: "Correcting …" },
  "write.submit": { de: "Korrigieren lassen", en: "Correct my text" },
  "write.empty": { de: "Schreib etwas! (Write something first.)", en: "Write something first." },

  // ---- settings ----
  "settings.subtitle": {
    de: "Your dates and goals. Everything on the dashboard is calculated from these.",
    en: "Your dates and goals. Everything on the dashboard is calculated from these.",
  },
  "settings.language": { de: "Sprache (app language)", en: "App language" },
  "settings.languageLabel": { de: "Sprache der App", en: "Language of the app" },
  "settings.languageHint": {
    de: "Deutsch shows the app in simple German with English hints, for daily practice.",
    en: "German shows the app in simple German with English hints, for daily practice.",
  },
  "settings.dates": { de: "Termine (dates)", en: "Dates" },
  "settings.ausbildungStart": { de: "Ausbildungsbeginn", en: "Ausbildung start" },
  "settings.goals": { de: "Ziele (goals)", en: "Goals" },
  "settings.dailyGoal": { de: "Tagesziel Deutsch (minutes)", en: "Daily German goal (minutes)" },
  "settings.streakMin": { de: "Streak: minimum minutes per day", en: "Streak: minimum minutes per day" },
  "settings.nicosTotal": { de: "Nicos Weg: total lessons", en: "Nicos Weg: total lessons" },
  "settings.nicosTarget": { de: "Nicos Weg: finish by", en: "Nicos Weg: finish by" },
  "settings.writing": { de: "Schreiben (writing)", en: "Writing" },
  "settings.level": { de: "Current level", en: "Current level" },
  "settings.explanations": { de: "Explanations in", en: "Explanations in" },
  "settings.ai": { de: "KI (AI for the writing correction)", en: "AI for the writing correction" },

  // ---- AI settings ----
  "ai.status": { de: "Status:", en: "Status:" },
  "ai.noKey": { de: "kein API-Key (no key)", en: "no API key" },
  "ai.keyInApp": { de: "saved in the app", en: "saved in the app" },
  "ai.keyInEnv": { de: "from the .env file", en: "from the .env file" },
  "ai.keyLabel": { de: "OpenRouter API-Key", en: "OpenRouter API key" },
  "ai.keyKeep": { de: "Leave empty to keep the current key", en: "Leave empty to keep the current key" },
  "ai.model": {
    de: "Modell (model) — price per million tokens, input / output",
    en: "Model — price per million tokens, input / output",
  },
  "ai.recommended": { de: "Empfohlen (recommended)", en: "Recommended" },
  "ai.current": { de: "(current)", en: "(current)" },
  "ai.test": { de: "Key testen (test)", en: "Test key" },
  "ai.remove": { de: "Key entfernen (remove)", en: "Remove key" },
  "ai.confirmRemove": {
    de: "Remove the saved OpenRouter key from the app?",
    en: "Remove the saved OpenRouter key from the app?",
  },
  "ai.hint": {
    de: "Get a key at openrouter.ai/keys. The key is stored only in this app's database on the server and is never shown again in full.",
    en: "Get a key at openrouter.ai/keys. The key is stored only in this app's database on the server and is never shown again in full.",
  },
  "ai.modelsLive": { de: "{n} models support the correction format.", en: "{n} models support the correction format." },
  "ai.modelsFallback": {
    de: "Could not load OpenRouter's model list, so only the recommended models are shown.",
    en: "Could not load OpenRouter's model list, so only the recommended models are shown.",
  },
  "ai.modelTip": {
    de: "Opus gives the best explanations; Sonnet and Haiku are cheaper.",
    en: "Opus gives the best explanations; Sonnet and Haiku are cheaper.",
  },
} as const;

export type MessageKey = keyof typeof M;
export type T = (key: MessageKey, vars?: Record<string, string | number>) => string;

export function makeT(lang: Lang): T {
  return (key, vars) => {
    let text: string = M[key][lang];
    if (vars) for (const [k, v] of Object.entries(vars)) text = text.replaceAll(`{${k}}`, String(v));
    return text;
  };
}

// ---- labels for stored values (the database keeps the German/neutral key) ----

const STUDY_LABELS_EN: Record<string, string> = {
  nicos: "Nicos Weg",
  grammatik: "Grammar",
  anki: "Anki",
  schreiben: "Writing",
  hoeren: "Listening",
  sprechen: "Speaking",
  lesen: "Reading",
  pruefung: "Exam practice",
  mathe: "Maths / electricity",
  it: "IT",
  bewerbung: "Applications",
};

/** Label of a study category. `germanLabel` is the label from seed.ts. */
export function studyLabel(lang: Lang, key: string, germanLabel: string): string {
  return lang === "en" ? (STUDY_LABELS_EN[key] ?? germanLabel) : germanLabel;
}

const TASK_CATEGORIES: Record<string, { de: string; en: string }> = {
  german: { de: "Deutsch", en: "German" },
  electrical: { de: "Elektro", en: "Electrical" },
  applications: { de: "Bewerbung", en: "Applications" },
  visa: { de: "Visum & Umzug", en: "Visa & move" },
};

export const TASK_CATEGORY_KEYS = Object.keys(TASK_CATEGORIES);

export function taskCategoryLabel(lang: Lang, key: string): string {
  return TASK_CATEGORIES[key]?.[lang] ?? key;
}

// Names of the default daily blocks. Blocks you add yourself keep the name you gave them.
const ACTIVITY_EN: Record<string, string> = {
  Grammatik: "Grammar",
  Schreiben: "Writing",
  Hören: "Listening",
  "Laut lesen": "Reading aloud",
  Sprechen: "Speaking",
};

export function activityLabel(lang: Lang, name: string): string {
  return lang === "en" ? (ACTIVITY_EN[name] ?? name) : name;
}

// Mistake types are stored with their German grammar name.
const MISTAKE_EN: Record<string, string> = {
  "Artikel / Genus": "Articles / gender",
  Kasus: "Case",
  Verbkonjugation: "Verb conjugation",
  Wortstellung: "Word order",
  Zeitform: "Tense",
  Präposition: "Preposition",
  Rechtschreibung: "Spelling",
  "Groß- / Kleinschreibung": "Capitalisation",
  Wortwahl: "Word choice",
  Sonstiges: "Other",
};

export function mistakeLabel(lang: Lang, category: string): string {
  return lang === "en" ? (MISTAKE_EN[category] ?? category) : category;
}

/** Notes of sessions logged by ticking a daily block are stored as "Plan: <activity> #<block id>". */
export function sessionNote(lang: Lang, note: string): string {
  const match = /^Plan: (.+) #[0-9]+$/.exec(note);
  return match ? `Plan: ${activityLabel(lang, match[1])}` : note;
}
