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
  "nav.grammar": { de: "Grammatik", en: "Grammar" },
  "nav.opposites": { de: "Gegenteile", en: "Opposites" },
  "nav.basics": { de: "Basics", en: "Basics" },
  "gram.subtitle": {
    de: "Kurze Regeln mit Mini-Tests. Grün = gemeistert (ab 80 % im Test). Falsche Antworten landen bei den Fehlern.",
    en: "Short rules with mini-tests. Green = mastered (80% or more in the test). Wrong answers go to your mistakes.",
  },
  "gram.byLevel": { de: "Nach Niveau", en: "By level" },
  "gram.byTopic": { de: "Nach Thema", en: "By topic" },
  "gram.topic.cases": { de: "Artikel & Fälle", en: "Articles & cases" },
  "gram.topic.verbs": { de: "Verben & Zeiten", en: "Verbs & tenses" },
  "gram.topic.sentence": { de: "Satzbau", en: "Word order & clauses" },
  "gram.topic.adjectives": { de: "Adjektive", en: "Adjectives" },
  "gram.mastered": { de: "Gemeistert", en: "Mastered" },
  "gram.notStarted": { de: "Neu", en: "Not started" },
  "gram.best": { de: "Bestes Ergebnis: {n} %", en: "Best: {n}%" },
  "gram.rules": { de: "{done}/{total} Regeln gemeistert", en: "{done}/{total} rules mastered" },
  "gram.mistakesCount": { de: "{n} Fehler", en: "{n} mistakes" },
  "gram.mistakesTitle": { de: "Fehler (mistakes)", en: "Mistakes" },
  "gram.mistakesText": {
    de: "Jede falsche Antwort landet hier. Mach sie nochmal: Richtig beantwortet = gelöscht.",
    en: "Every wrong answer lands here. Redo them: answered right = removed.",
  },
  "gram.mistakesEmpty": { de: "Keine Fehler gespeichert. 🎉", en: "No mistakes saved. 🎉" },
  "gram.redo": { de: "Fehler wiederholen ({n})", en: "Redo mistakes ({n})" },
  "gram.tabSheet": { de: "Spickzettel (cheat sheet)", en: "Cheat sheet" },
  "gram.tabTest": { de: "Test", en: "Test" },
  "gram.tabMastery": { de: "Fortschritt (mastery)", en: "Mastery" },
  "gram.examples": { de: "Beispiele", en: "Examples" },
  "gram.start": { de: "Test starten (10 Fragen)", en: "Start the test (10 questions)" },
  "gram.startMistakes": { de: "Los geht's ({n} Fragen)", en: "Start ({n} questions)" },
  "gram.question": { de: "Frage {n} von {total}", en: "Question {n} of {total}" },
  "gram.check": { de: "Prüfen", en: "Check" },
  "gram.next": { de: "Weiter →", en: "Next →" },
  "gram.finish": { de: "Ergebnis →", en: "See result →" },
  "gram.right": { de: "Richtig!", en: "Right!" },
  "gram.wrong": { de: "Falsch. Richtig ist:", en: "Wrong. The answer is:" },
  "gram.orderHint": { de: "Tippe die Wörter in der richtigen Reihenfolge an.", en: "Tap the words in the right order." },
  "gram.reset": { de: "Zurücksetzen", en: "Reset" },
  "gram.answer": { de: "Antwort", en: "Answer" },
  "gram.whyYours": { de: "Warum nicht „{answer}“?", en: "Why not “{answer}”?" },
  "gram.alsoCorrect": { de: "Deine Antwort ist auch richtig.", en: "Your answer is also correct." },
  "gram.countRight": { de: "Als richtig zählen", en: "Count it as right" },
  "gram.result": { de: "{score} von {total} richtig ({pct} %)", en: "{score} of {total} right ({pct}%)" },
  "gram.resultMastered": { de: "Gemeistert! 🎉", en: "Mastered! 🎉" },
  "gram.resultMore": { de: "Noch nicht ganz: ab 80 % wird die Regel grün.", en: "Not quite: from 80% the rule turns green." },
  "gram.mistakesSaved": { de: "{n} Fehler gespeichert, zum Wiederholen.", en: "{n} mistakes saved to redo later." },
  "gram.again": { de: "Nochmal", en: "Try again" },
  "gram.back": { de: "← Alle Regeln", en: "← All rules" },
  "gram.attempts": { de: "Letzte Tests", en: "Last tests" },
  "gram.noAttempts": { de: "Noch kein Test gemacht.", en: "No test yet." },
  "gram.ruleMistakes": { de: "Deine Fehler bei dieser Regel", en: "Your mistakes on this rule" },
  "gram.youWrote": { de: "Deine Antwort: {given}", en: "Your answer: {given}" },
  "gram.timesWrong": { de: "{n}× falsch", en: "wrong {n}×" },
  "gram.remove": { de: "Entfernen", en: "Remove" },
  "opp.subtitle": {
    de: "Wörter merkt man sich leichter im Paar: das Wort und sein Gegenteil. Tippe auf 🔊 zum Anhören.",
    en: "Words stick better in pairs: a word and its opposite. Tap 🔊 to hear them.",
  },
  "opp.all": { de: "Alle", en: "All" },
  "opp.cat.verbs": { de: "Verben", en: "Verbs" },
  "opp.cat.adjectives": { de: "Adjektive", en: "Adjectives" },
  "opp.cat.places": { de: "Präpositionen & Richtungen", en: "Prepositions & directions" },
  "opp.quiz": { de: "⚡ Quiz", en: "⚡ Quiz" },
  "opp.cards": { de: "← Karten", en: "← Cards" },
  "opp.prompt": { de: "Was ist das Gegenteil?", en: "What's the opposite?" },
  "opp.modeType": { de: "Schreiben", en: "Type" },
  "opp.modeChoose": { de: "Auswählen", en: "Choose" },
  "opp.score": { de: "{n} von {total} richtig", en: "{n} of {total} right" },
  "opp.newRound": { de: "Neue Runde", en: "New round" },
  "opp.placeholder": { de: "Gegenteil …", en: "Opposite …" },
  "bas.subtitle": { de: "Das Bildwörterbuch für jeden Tag. Tippe auf ein Wort zum Anhören.", en: "The everyday picture dictionary. Tap a word to hear it." },
  "bas.colors": { de: "Farben (colours)", en: "Colours" },
  "bas.wq": { de: "W-Fragen (question words)", en: "Question words" },
  "bas.numbers": { de: "Zahlen (numbers)", en: "Numbers" },
  "bas.numbersTip": { de: "21 = einundzwanzig: erst die Einer, dann die Zehner.", en: "21 = einundzwanzig: the units come before the tens (one-and-twenty)." },
  "bas.time": { de: "Uhrzeit (time)", en: "Telling the time" },
  "bas.timeHint": { de: "Wie spät ist es? Schreib die Uhrzeit so, wie man sie sagt (z. B. halb vier).", en: "What time is it? Type it the way people say it (e.g. halb vier)." },
  "bas.timeShow": { de: "Lösung zeigen", en: "Show the answer" },
  "bas.timeNew": { de: "Neue Uhrzeit", en: "New time" },
  "bas.timeAlso": { de: "Auch richtig:", en: "Also right:" },
  "bas.days": { de: "Tage, Monate, Jahreszeiten", en: "Days, months, seasons" },
  "bas.allDer": { de: "Alle Tage, Monate und Jahreszeiten sind der.", en: "All days, months and seasons are der." },
  "bas.home": { de: "Wohnung & Möbel", en: "Home & furniture" },
  "bas.food": { de: "Essen & Trinken", en: "Food & drink" },
  "bas.body": { de: "Körperteile", en: "Body parts" },
  "bas.bodyFront": { de: "Vorne", en: "Front" },
  "bas.bodyBack": { de: "Hinten", en: "Back" },
  "bas.bodyHint": { de: "Zeig auf einen Punkt oder ein Wort.", en: "Point at a dot or a word." },
  "bas.clothes": { de: "Kleidung", en: "Clothes" },
  "bas.city": { de: "Stadt & Richtungen", en: "Town & directions" },
  "bas.jobs": { de: "Berufe", en: "Jobs" },
  "bas.jobsHint": { de: "Die weibliche Form endet fast immer auf -in und ist immer die.", en: "The female form almost always ends in -in and is always die." },
  "bas.weather": { de: "Wetter", en: "Weather" },
  "bas.word": { de: "Wort", en: "Word" },
  "bas.example": { de: "Beispiel", en: "Example" },
  "bas.answer": { de: "Antwort", en: "Answer" },
  "bas.credits": { de: "Bildnachweise", en: "Photo credits" },
  "bas.creditsText": {
    de: "Die Fotos stammen aus Wikimedia Commons und Wikipedia und stehen unter freien Lizenzen. Hier die Urheber und Lizenzen.",
    en: "The photos come from Wikimedia Commons and Wikipedia under free licences. Here are the authors and licences.",
  },
  "bas.onlyPlural": { de: "nur Plural", en: "plural only" },
  "art.legend": { de: "Artikel-Farben", en: "Article colours" },
  "nav.language": { de: "Sprache der App", en: "App language" },

  // ---- common ----
  "common.save": { de: "Speichern", en: "Save" },
  "common.undo": { de: "Rückgängig (undo)", en: "Undo" },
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
  "lesson.history": { de: "Vergangene Tage eintragen (edit past days)", en: "Edit past days" },
  "lesson.historyHint": {
    de: "Wie viele Lektionen hast du an jedem Tag gemacht? Daraus berechnet die App dein Tempo und die Prognose.",
    en: "How many lessons did you do on each day? The pace and the forecast are calculated from these.",
  },
  "lesson.historyInvalid": { de: "Pro Tag 0 bis {max} Lektionen.", en: "0 to {max} lessons per day." },
  "lesson.historyTotal": { de: "Summe: {n} Lektionen", en: "Total: {n} lessons" },
  "lesson.undo": { de: "Eine Lektion zurücknehmen", en: "Undo one lesson" },

  // ---- today ----
  "today.head": {
    de: "{done}/{total} Blöcke erledigt · {minutes} / {goal} Deutsch",
    en: "{done}/{total} blocks done · {minutes} / {goal} of German",
  },
  "today.plan": { de: "Tagesplan (daily plan)", en: "Daily plan" },
  "today.addBlock": { de: "+ Block hinzufügen (add a block)", en: "+ Add a block" },
  "today.suggested": { de: "Vorschlag: {time}", en: "Suggested: {time}" },
  "today.spent": { de: "Zeit gelernt (Minuten)", en: "Time spent (minutes)" },
  "today.useSuggested": { de: "Vorschlag übernehmen", en: "Use the suggestion" },
  "today.loggedMin": { de: "✓ {time} von {suggested}", en: "✓ {time} of {suggested}" },
  "today.planTotal": {
    de: "Vorschlag gesamt: {suggested} · eingetragen: {logged}",
    en: "Suggested in total: {suggested} · logged: {logged}",
  },
  "today.minutesLabel": { de: "Vorgeschlagene Minuten", en: "Suggested minutes" },
  "today.editBlock": { de: "Block bearbeiten", en: "Edit block" },
  "today.days": { de: "Wochentage (days)", en: "Days of the week" },
  "today.activeFrom": { de: "Gilt ab (optional)", en: "From (optional)" },
  "today.activeUntil": { de: "Gilt bis (optional)", en: "Until (optional)" },
  "today.untilDate": { de: "bis {date}", en: "until {date}" },
  "today.week": { de: "Diese Woche (this week)", en: "This week" },
  "today.weekTotal": {
    de: "Vorschlag: {suggested} · eingetragen: {logged}",
    en: "Suggested: {suggested} · logged: {logged}",
  },
  "today.weekSuggested": { de: "Vorschlag", en: "Suggested" },
  "today.weekLogged": { de: "Eingetragen", en: "Logged" },
  "today.newPlanTitle": { de: "Neuer Wochenplan verfügbar", en: "New weekly plan available" },
  "today.newPlanText": {
    de: "Based on the research report: about 27 h a week, different per weekday (speaking partner Tue/Thu/Sat, light Sunday) and per phase (A1→A2, B1 exam prep, B2). Loading it replaces your current blocks; time you already logged is kept.",
    en: "Based on the research report: about 27 h a week, different per weekday (speaking partner Tue/Thu/Sat, light Sunday) and per phase (A1→A2, B1 exam prep, B2). Loading it replaces your current blocks; time you already logged is kept.",
  },
  "today.loadPlan": { de: "Wochenplan laden", en: "Load the weekly plan" },
  "today.loadPlanConfirm": {
    de: "Replace all blocks of your plan with the research-based weekly plan? Time you already logged is kept.",
    en: "Replace all blocks of your plan with the research-based weekly plan? Time you already logged is kept.",
  },
  "today.resetPlan": { de: "Plan zurücksetzen (reset plan)", en: "Reset the plan" },
  "today.resetPlanText": {
    de: "Puts back the research-based weekly plan and removes your own changes to the blocks.",
    en: "Puts back the research-based weekly plan and removes your own changes to the blocks.",
  },
  "today.activity": { de: "Aktivität", en: "Activity" },
  "today.activityExample": { de: "z. B. Podcast", en: "e.g. podcast" },
  "today.detail": { de: "Detail", en: "Detail" },
  "today.logged": { de: "Heute gelernt (logged today)", en: "Logged today" },
  "today.empty": {
    de: "Noch nichts. Trag bei jedem Block ein, wie lange du wirklich gelernt hast, oder nutze den Timer.",
    en: "Nothing yet. Enter the time you really spent next to each block, or use the timer.",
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
  "tasks.updateTitle": { de: "Neue Aufgabenliste für deinen Plan", en: "New task list for your plan" },
  "tasks.updateText": {
    de: "Die Aufgaben passen jetzt zum Wochenplan: nur einmalige Meilensteine (tägliche Gewohnheiten stehen im Tagesplan), jede mit eigenem Datum, B1-Prüfung am 3.–4. Mai. Erledigte und eigene Aufgaben bleiben.",
    en: "The tasks now match the weekly plan: one-off milestones only (daily habits are in the daily plan), each with its own date, and the B1 exam on 3–4 May. Done tasks and tasks you added yourself stay.",
  },
  "tasks.update": { de: "Aufgaben aktualisieren", en: "Update tasks" },
  "tasks.updateConfirm": {
    de: "Offene Aufgaben aus der alten Liste werden ersetzt. Erledigte und eigene Aufgaben bleiben. Weiter?",
    en: "Open tasks from the old list will be replaced. Done tasks and your own tasks stay. Continue?",
  },
  "tasks.auto": { de: "automatisch", en: "automatic" },
  "tasks.autoRoutine": {
    de: "Hakt sich selbst ab, sobald du 10 Wörter hast und deine erste Wiederholung gemacht hast.",
    en: "Ticks itself once you have 10 words and have done your first review.",
  },
  "tasks.autoNicos": {
    de: "Hakt sich selbst ab, wenn dein Nicos-Weg-Zähler Lektion {n} erreicht (geschätzt: ein Drittel des Kurses pro Niveau).",
    en: "Ticks itself when your Nicos Weg count reaches lesson {n} (estimate: a third of the course per level).",
  },
  "tasks.autoMock": {
    de: "Hakt sich selbst ab, wenn du ein Prüfungstraining von 2 Stunden oder mehr einträgst.",
    en: "Ticks itself when you log a practice test of 2 hours or more.",
  },
  "tasks.autoManual": {
    de: "Hakst du sie selbst ab (oder wieder auf), entscheidest ab dann du.",
    en: "If you tick or untick it yourself, you decide from then on.",
  },
  "today.tasksWeek": { de: "Aufgaben diese Woche (tasks this week)", en: "Tasks this week" },
  "today.tasksWeekEmpty": { de: "Diese Woche ist keine Aufgabe fällig. 🎉", en: "No task due this week. 🎉" },
  "today.allTasks": { de: "Alle Aufgaben →", en: "All tasks →" },
  "tasks.doneToast": { de: "Erledigt: {name}", en: "Done: {name}" },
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
  "write.useWords": { de: "Benutze diese Wörter (use these words)", en: "Try to use these words" },
  "write.useWordsHint": {
    de: "Grün = im Text gefunden. Die KI sagt dir in der Korrektur, ob du sie richtig benutzt hast.",
    en: "Green = found in your text. The correction tells you whether you used them correctly.",
  },
  "write.useWordsCount": { de: "{n}/{total} benutzt", en: "{n}/{total} used" },
  "write.otherWords": { de: "Andere Wörter", en: "Other words" },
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
  "settings.nicosBefore": {
    de: "Nicos Weg: Lektionen schon vor der App fertig",
    en: "Nicos Weg: lessons finished before using the app",
  },
  "settings.newCards": { de: "Neue Karten pro Tag (new cards per day)", en: "New cards per day" },
  "settings.newCardsHint": {
    de: "1 Wort = 2 Karten (20 = 10 neue Wörter pro Tag). Die zweite Richtung eines Wortes, das du schon kennst, zählt nicht dazu. Mehr neue Karten = mehr Wiederholungen in den nächsten Tagen.",
    en: "1 word = 2 cards (20 = 10 new words a day). The second direction of a word you've already seen doesn't count. More new cards means more reviews in the next days.",
  },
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

  // ---- navigation (learning tools) ----
  "nav.vocab": { de: "Vokabeln", en: "Vocabulary" },
  "nav.drills": { de: "Übungen", en: "Drills" },
  "nav.review": { de: "Rückblick", en: "Review" },
  "dash.reviewDue": { de: "Zeit für deinen Wochenrückblick →", en: "Time for your weekly review →" },

  // ---- vocabulary trainer ----
  "vocab.subtitle": {
    de: "Type the answer: German to English, and English plus Arabic to German. Words you know come back less often.",
    en: "Type the answer: German to English, and English plus Arabic to German. Words you know come back less often.",
  },
  "vocab.due": { de: "Fällig (due)", en: "Due" },
  "vocab.new": { de: "Neu", en: "New" },
  "vocab.total": { de: "Gesamt", en: "Total" },
  "vocab.learned": { de: "Gelernt (≥ 21 Tage)", en: "Learned (≥ 21 days)" },
  "vocab.reviewedToday": { de: "Heute wiederholt", en: "Reviewed today" },
  "vocab.session": { de: "Wiederholen (review)", en: "Review" },
  "vocab.practise": { de: "Trotzdem üben ({n} Karten)", en: "Practise anyway ({n} cards)" },
  "vocab.practiseHint": {
    de: "Wörter, die du schon gelernt hast, die schwierigsten zuerst. Zählt nicht: Es ändert nicht, wann die Karten wiederkommen.",
    en: "Words you've already studied, hardest first. It doesn't count: when the cards come back stays the same.",
  },
  "vocab.practiceBadge": { de: "Übung (zählt nicht)", en: "Practice (doesn't count)" },
  "vocab.explaining": { de: "Erklärung kommt …", en: "Getting an explanation…" },
  "vocab.why": { de: "Warum?", en: "Why?" },
  "vocab.kind.synonym": { de: "Auch richtig", en: "Also right" },
  "vocab.kind.close": { de: "Fast: andere Nuance", en: "Close: different nuance" },
  "vocab.kind.form": { de: "Richtiges Wort, falsche Form", en: "Right word, wrong form" },
  "vocab.kind.different": { de: "Andere Bedeutung", en: "Different meaning" },
  "vocab.alsoRight": {
    de: "Deine Antwort passt hier auch. Klick auf „Ich hatte recht“.",
    en: "Your answer works here too. Click “I was right”.",
  },
  "vocab.start": { de: "Los geht's ({n} Karten)", en: "Start ({n} cards)" },
  "vocab.nothingDue": {
    de: "Nichts fällig. 🎉 Come back tomorrow, or add new words below.",
    en: "Nothing due. 🎉 Come back tomorrow, or add new words below.",
  },
  "vocab.show": { de: "Antwort zeigen", en: "Show answer" },
  "vocab.again": { de: "Nochmal", en: "Again" },
  "vocab.hard": { de: "Schwer", en: "Hard" },
  "vocab.good": { de: "Gut", en: "Good" },
  "vocab.easy": { de: "Einfach", en: "Easy" },
  "vocab.finished": { de: "Fertig! {n} Karten wiederholt. 🎉", en: "Done! {n} cards reviewed. 🎉" },
  "vocab.end": { de: "Beenden", en: "End session" },
  "vocab.left": { de: "noch {n}", en: "{n} left" },
  "vocab.keys": {
    de: "Tastatur: Leertaste = zeigen, 1–4 = bewerten",
    en: "Keyboard: space = show answer, 1–4 = grade",
  },
  "vocab.addTitle": { de: "Wort hinzufügen (add a word)", en: "Add a word" },
  "vocab.german": { de: "Deutsch", en: "German" },
  "vocab.germanExample": { de: "z. B. die Steckdose", en: "e.g. die Steckdose" },
  "vocab.meaning": { de: "Bedeutung (meaning)", en: "Meaning" },
  "vocab.meaningExample": { de: "z. B. socket / prise", en: "e.g. socket / prise" },
  "vocab.needBoth": { de: "Enter the German word and its meaning.", en: "Enter the German word and its meaning." },
  "vocab.exists": { de: "„{word}“ ist schon in deiner Liste.", en: "“{word}” is already in your list." },
  "vocab.added": { de: "„{word}“ hinzugefügt.", en: "“{word}” added." },
  "vocab.list": { de: "Alle Wörter ({n})", en: "All words ({n})" },
  "vocab.next": { de: "Nächste Wiederholung", en: "Next review" },
  "vocab.statusNew": { de: "neu", en: "new" },
  "vocab.empty": {
    de: "Noch keine Wörter. Add some here, or get them from your writing corrections.",
    en: "No words yet. Add some here, or get them from your writing corrections.",
  },
  "vocab.confirmDelete": { de: "„{word}“ löschen?", en: "Delete “{word}”?" },
  "vocab.words": { de: "Wörter", en: "Words" },

  // typed review
  "vocab.mode": { de: "Richtung (direction)", en: "Direction" },
  "vocab.modeBoth": { de: "Beide", en: "Both" },
  "vocab.modeDeEn": { de: "Deutsch → Englisch", en: "German → English" },
  "vocab.modeEnDe": { de: "Englisch + Arabisch → Deutsch", en: "English + Arabic → German" },
  "vocab.typeEnglish": { de: "Bedeutung auf Englisch", en: "Meaning in English" },
  "vocab.typeGerman": { de: "Auf Deutsch, mit Artikel (der/die/das)", en: "In German, with the article (der/die/das)" },
  "vocab.check": { de: "Prüfen", en: "Check" },
  "vocab.dontKnow": { de: "Weiß ich nicht", en: "I don't know" },
  "vocab.correct": { de: "✓ Richtig!", en: "✓ Correct!" },
  "vocab.almost": { de: "≈ Fast richtig.", en: "≈ Almost." },
  "vocab.wrong": { de: "✗ Falsch.", en: "✗ Wrong." },
  "vocab.yourAnswer": { de: "Deine Antwort: {answer}", en: "Your answer: {answer}" },
  "vocab.reasonTypo": { de: "Kleiner Tippfehler.", en: "Small typo." },
  "vocab.reasonCapital": {
    de: "Groß- und Kleinschreibung prüfen: Nomen schreibt man groß.",
    en: "Check the capital letters: German nouns start with a capital.",
  },
  "vocab.reasonUmlaut": { de: "Umlaute prüfen (ä, ö, ü, ß).", en: "Check the umlauts (ä, ö, ü, ß)." },
  "vocab.reasonArticle": { de: "Richtiges Wort, falscher Artikel.", en: "Right word, wrong article." },
  "vocab.reasonNoArticle": { de: "Der Artikel fehlt (der/die/das).", en: "The article is missing (der/die/das)." },
  "vocab.nextCard": { de: "Weiter →", en: "Next →" },
  "vocab.iWasRight": { de: "Ich hatte recht", en: "I was right" },
  "vocab.tooEasy": { de: "Zu leicht", en: "Too easy" },
  "vocab.swipeHint": { de: "Enter, → oder wischen = nächste Karte", en: "Enter, → or swipe = next card" },
  "vocab.listen": { de: "Anhören", en: "Listen" },
  "vocab.pluralIs": { de: "Plural: {plural}", en: "Plural: {plural}" },
  "vocab.finishedScore": { de: "Fertig! {n} Karten, {correct} richtig. 🎉", en: "Done! {n} cards, {correct} correct. 🎉" },

  // creating cards
  "vocab.create": { de: "Karten erstellen (create cards)", en: "Create cards" },
  "vocab.tabTopic": { de: "Thema / Lektion", en: "Topic / lesson" },
  "vocab.tabWords": { de: "Meine Wörter", en: "My words" },
  "vocab.tabTexts": { de: "Aus meinen Texten", en: "From my writing" },
  "vocab.tabManual": { de: "Manuell", en: "By hand" },
  "vocab.topicLabel": { de: "Was hast du heute gelernt? (what did you learn today?)", en: "What did you learn today?" },
  "vocab.topicExample": {
    de: "z. B. Nicos Weg A1: Im Supermarkt · Werkzeuge · die Uhrzeit",
    en: "e.g. Nicos Weg A1: Im Supermarkt · tools · telling the time",
  },
  "vocab.wordsLabel": { de: "Ein Wort pro Zeile (one word per line)", en: "One word per line" },
  "vocab.wordsHint": {
    de: "German, English, French or Arabic. The AI adds the article, the English and the Arabic.",
    en: "German, English, French or Arabic. The AI adds the article, the English and the Arabic.",
  },
  "vocab.textsHint": {
    de: "The AI picks useful words from your last corrected texts.",
    en: "The AI picks useful words from your last corrected texts.",
  },
  "vocab.count": { de: "Anzahl (how many)", en: "How many" },
  "vocab.focus": { de: "Schwerpunkt (focus)", en: "Focus" },
  "vocab.focusAll": { de: "Alles", en: "Everything" },
  "vocab.focusNouns": { de: "Nomen", en: "Nouns" },
  "vocab.focusVerbs": { de: "Verben", en: "Verbs" },
  "vocab.focusAdjectives": { de: "Adjektive", en: "Adjectives" },
  "vocab.focusPhrases": { de: "Ausdrücke (phrases)", en: "Phrases" },
  "vocab.generate": { de: "Karten vorschlagen", en: "Suggest cards" },
  "vocab.generating": { de: "Wird erstellt …", en: "Creating …" },
  "vocab.needKey": {
    de: "Add your OpenRouter key in the settings to let the AI create cards. Adding by hand works without it.",
    en: "Add your OpenRouter key in the settings to let the AI create cards. Adding by hand works without it.",
  },
  "vocab.needTopic": { de: "Type a topic or a lesson title.", en: "Type a topic or a lesson title." },
  "vocab.needWords": { de: "Type at least one word.", en: "Type at least one word." },
  "vocab.noTexts": {
    de: "No corrected texts yet. Write a text in the Schreiben tab first.",
    en: "No corrected texts yet. Write a text in the Writing tab first.",
  },
  "vocab.preview": { de: "Vorschau: wählen und korrigieren", en: "Preview: choose and correct" },
  "vocab.previewHint": {
    de: "Check the articles and the Arabic before saving. Untick the cards you don't want.",
    en: "Check the articles and the Arabic before saving. Untick the cards you don't want.",
  },
  "vocab.already": { de: "schon vorhanden", en: "already in your list" },
  "vocab.saveSelected": { de: "{n} Wörter speichern", en: "Save {n} words" },
  "vocab.discard": { de: "Verwerfen", en: "Discard" },
  "vocab.savedCount": { de: "{added} Wörter gespeichert (je 2 Karten).", en: "{added} words saved (2 cards each)." },
  "vocab.skippedCount": { de: "{skipped} übersprungen (schon vorhanden).", en: "{skipped} skipped (already in your list)." },
  "vocab.english": { de: "Englisch", en: "English" },
  "vocab.arabic": { de: "Arabisch (optional)", en: "Arabic (optional)" },
  "vocab.alternatives": { de: "Auch richtig (also correct)", en: "Also correct" },
  "vocab.example": { de: "Beispielsatz", en: "Example sentence" },
  "vocab.search": { de: "Suchen …", en: "Search …" },
  "vocab.edit": { de: "Bearbeiten", en: "Edit" },
  "vocab.cancel": { de: "Abbrechen", en: "Cancel" },
  "vocab.showing": { de: "{n} von {total} angezeigt", en: "Showing {n} of {total}" },

  // ---- mistake drills ----
  "drill.subtitle": {
    de: "Gap-fill exercises written by the AI for one mistake type, built from the mistakes you actually made.",
    en: "Gap-fill exercises written by the AI for one mistake type, built from the mistakes you actually made.",
  },
  "drill.new": { de: "Neue Übung (new drill)", en: "New drill" },
  "drill.type": { de: "Fehlertyp (mistake type)", en: "Mistake type" },
  "drill.count": { de: "{n}× in 30 Tagen", en: "{n}× in 30 days" },
  "drill.generate": { de: "Übung erstellen", en: "Create drill" },
  "drill.generating": { de: "Wird erstellt …", en: "Creating …" },
  "drill.rule": { de: "Regel (rule)", en: "Rule" },
  "drill.check": { de: "Prüfen (check)", en: "Check answers" },
  "drill.caps": {
    de: "Capital letters count. Punctuation doesn't.",
    en: "Capital letters count. Punctuation doesn't.",
  },
  "drill.result": { de: "Ergebnis: {score} / {total}", en: "Result: {score} / {total}" },
  "drill.explaining": { de: "Erklärungen zu deinen Fehlern kommen …", en: "Getting explanations of your mistakes…" },
  "drill.explainFailed": { de: "Die Erklärungen konnten nicht geladen werden.", en: "The explanations could not be loaded." },
  "drill.accepted": { de: "Als richtig gezählt.", en: "Counted as right." },
  "drill.correctAnswer": { de: "Richtig:", en: "Correct:" },
  "drill.noAnswer": { de: "(keine Antwort)", en: "(no answer)" },
  "drill.another": { de: "Noch eine Übung zu diesem Typ", en: "Another drill of this type" },
  "drill.history": { de: "Verlauf (history)", en: "History" },
  "drill.none": { de: "Noch keine Übungen.", en: "No drills yet." },
  "drill.open": { de: "offen", en: "not done" },
  "drill.confirmDelete": { de: "Diese Übung löschen?", en: "Delete this drill?" },

  // ---- weekly review ----
  "review.subtitle": {
    de: "Your last 7 days in numbers, and an AI coach that turns them into three actions for next week.",
    en: "Your last 7 days in numbers, and an AI coach that turns them into three actions for next week.",
  },
  "review.week": { de: "Letzte 7 Tage ({from} – {to})", en: "Last 7 days ({from} – {to})" },
  "review.german": { de: "Deutsch gelernt", en: "German studied" },
  "review.ofTarget": { de: "{pct}% vom Wochenziel ({target})", en: "{pct}% of the weekly target ({target})" },
  "review.vsLast": { de: "Vorwoche: {minutes}", en: "week before: {minutes}" },
  "review.daysStudied": { de: "Lerntage", en: "Days studied" },
  "review.daysSub": { de: "von 7 · Streak {n}", en: "of 7 · streak {n}" },
  "review.lessons": { de: "Nicos-Weg-Lektionen", en: "Nicos Weg lessons" },
  "review.lessonsSub": { de: "{done} / {total} gesamt", en: "{done} / {total} in total" },
  "review.tasks": { de: "Aufgaben erledigt", en: "Tasks done" },
  "review.overdue": { de: "{n} überfällig", en: "{n} overdue" },
  "review.writing": { de: "Texte geschrieben", en: "Texts written" },
  "review.vocab": { de: "Vokabeln wiederholt", en: "Vocabulary reviews" },
  "review.vocabSub": { de: "{n} jetzt fällig", en: "{n} due now" },
  "review.drills": { de: "Übungen gemacht", en: "Drills done" },
  "review.drillAvg": { de: "Durchschnitt {pct}%", en: "average {pct}%" },
  "review.topMistakes": { de: "Häufigste Fehler der Woche", en: "Most frequent mistakes this week" },
  "review.noMistakes": { de: "No corrections this week.", en: "No corrections this week." },
  "review.byCategory": { de: "Zeit nach Kategorie", en: "Time by category" },
  "review.noTime": { de: "No study time logged this week.", en: "No study time logged this week." },
  "review.coach": { de: "KI-Coach (AI coach)", en: "AI coach" },
  "review.coachHint": {
    de: "The coach reads the numbers above and proposes three actions for next week. Best done on Sunday.",
    en: "The coach reads the numbers above and proposes three actions for next week. Best done on Sunday.",
  },
  "review.generate": { de: "Rückblick erstellen", en: "Create this week's review" },
  "review.generating": { de: "Wird erstellt …", en: "Creating …" },
  "review.title": { de: "Rückblick {from} – {to}", en: "Review of {from} – {to}" },
  "review.wentWell": { de: "Gut gelaufen (went well)", en: "Went well" },
  "review.improve": { de: "Verbessern (to improve)", en: "To improve" },
  "review.actions": { de: "Aktionen für nächste Woche", en: "Actions for next week" },
  "review.addTask": { de: "+ Als Aufgabe", en: "+ Add as task" },
  "review.added": { de: "✓ Aufgabe erstellt", en: "✓ Task created" },
  "review.history": { de: "Frühere Rückblicke", en: "Earlier reviews" },
  "review.confirmDelete": { de: "Diesen Rückblick löschen?", en: "Delete this review?" },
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
  anki: "Vocabulary",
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
  Vokabeln: "Vocabulary",
  "Vokabeln (Wiederholung)": "Vocabulary (reviews)",
  "Vokabeln (neue Wörter)": "Vocabulary (new words)",
  "Nicos Weg + Grammatik": "Nicos Weg + grammar",
  "Grammatik (B2)": "Grammar (B2)",
  "Hören & Lesen": "Listening & reading",
  "Leichter Input": "Light input",
  "Sprechen (Shadowing + 4/3/2)": "Speaking (shadowing + 4/3/2)",
  Prüfungstraining: "Exam practice",
  "Sprechen mit Partner": "Speaking with a partner",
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
  if (note === "Vokabeltrainer") return lang === "en" ? "Vocabulary trainer" : note;
  return match ? `Plan: ${activityLabel(lang, match[1])}` : note;
}
