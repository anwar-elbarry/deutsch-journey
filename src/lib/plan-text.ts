// German versions of the default plan's texts. The plan, its phases and its tasks are stored with their
// English text (seed.ts); in German mode these maps show the German version. Texts you wrote or changed
// yourself are not in the maps and show as you typed them.
import type { Lang } from "./i18n";

const PHASE_DE: Record<string, string> = {
  "Phase 1 — A1 → A2 (Nicos Weg)": "Phase 1 — A1 → A2 (Nicos Weg)",
  "Phase 2 — B1 + B1 exam": "Phase 2 — B1 + B1-Prüfung",
  "Phase 3 — B2 + Praktikum": "Phase 3 — B2 + Praktikum",
  "Phase 4 — Application file": "Phase 4 — Bewerbungsmappe",
  "Phase 5 — Applications": "Phase 5 — Bewerbungen",
  "Phase 6 — Visa and departure": "Phase 6 — Visum und Ausreise",
};

const TASK_DE: Record<string, string> = {
  // Phase 1
  "Set up the daily routine in the app: vocabulary every morning, new words every evening":
    "Tagesroutine in der App einrichten: jeden Morgen Vokabeln wiederholen, jeden Abend neue Wörter",
  "Get a grammar book (Menschen / Schritte international A1–A2)":
    "Ein Grammatikbuch besorgen (Menschen / Schritte international A1–A2)",
  "Find 2–3 regular speaking partners (Discord, Tandem / HelloTalk) who agree to correct you":
    "2–3 feste Sprechpartner finden (Discord, Tandem / HelloTalk), die dich korrigieren",
  "Nicos Weg A1 finished": "Nicos Weg A1 abgeschlossen",
  "DW A1 placement test": "DW-Einstufungstest A1",
  "Contact 5–10 electricians about a Praktikum (May–June)":
    "5–10 Elektrobetriebe wegen eines Praktikums (Mai–Juni) kontaktieren",
  "Nicos Weg A2 finished": "Nicos Weg A2 abgeschlossen",
  "DW A2 placement test": "DW-Einstufungstest A2",
  "Book the Goethe B1 exam (3–4 May 2027)": "Goethe-B1-Prüfung buchen (3.–4. Mai 2027)",
  // Phase 2
  "First full B1 mock under time (note the score of each module)":
    "Erste komplette B1-Probeprüfung mit Zeitlimit (Ergebnis jedes Moduls notieren)",
  "Nicos Weg B1 finished": "Nicos Weg B1 abgeschlossen",
  "Confirm the Praktikum dates": "Praktikumstermine bestätigen",
  "Full B1 mock passed comfortably (≥ 70 in every module)":
    "Komplette B1-Probeprüfung sicher bestanden (≥ 70 in jedem Modul)",
  "Take the Goethe B1 exam (3–4 May 2027)": "Goethe-B1-Prüfung ablegen (3.–4. Mai 2027)",
  // Phase 3
  "B2 course book (Aspekte neu B2 / Sicher! B2)": "B2-Lehrbuch (Aspekte neu B2 / Sicher! B2)",
  "Register for Goethe B2 (7–8 July) when registration opens on 24 May":
    "Für Goethe B2 (7.–8. Juli) anmelden, sobald die Anmeldung am 24. Mai öffnet",
  "B1 certificate in hand + decide whether EGT is right for you":
    "B1-Zertifikat erhalten + entscheiden, ob EGT das Richtige für dich ist",
  "Electrical Praktikum (4 weeks)": "Praktikum Elektrotechnik (4 Wochen)",
  "Get a signed Praktikum certificate listing your tasks":
    "Unterschriebene Praktikumsbescheinigung mit Tätigkeitsbeschreibung einholen",
  "Take the Goethe B2 exam (7–8 July 2027)": "Goethe-B2-Prüfung ablegen (7.–8. Juli 2027)",
  // Phase 4
  "Jobbörse email alert (EGT, Betriebstechnik, Automatisierung)":
    "Jobbörse: E-Mail-Benachrichtigung einrichten (EGT, Betriebstechnik, Automatisierung)",
  "German CV (Elektroniker version + FI version)": "Deutscher Lebenslauf (Version Elektroniker + Version FI)",
  "B2 result (about 3 weeks after the exam); if a module failed, rebook only that module":
    "B2-Ergebnis (etwa 3 Wochen nach der Prüfung); falls ein Modul nicht bestanden wurde, nur dieses Modul neu buchen",
  "Apply for an official evaluation of the Bac (Zeugnisanerkennungsstelle)":
    "Offizielle Bewertung des Bac beantragen (Zeugnisanerkennungsstelle)",
  "Cover letters: EGT / Betriebstechnik / FI": "Anschreiben: EGT / Betriebstechnik / FI",
  "Simple translations of the Bac + YouCode certificate": "Einfache Übersetzungen des Bac + YouCode-Zertifikats",
  "Watch the 60 shortlisted companies (career pages, start dates)":
    "Die 60 ausgewählten Firmen beobachten (Karriereseiten, Starttermine)",
  "Electrical project (ESP32 + relay + web app), documented in German":
    "Elektroprojekt (ESP32 + Relais + Web-App), auf Deutsch dokumentiert",
  "One full Einstellungstest practice test (maths, logic, electricity)":
    "Ein kompletter Übungs-Einstellungstest (Mathe, Logik, Elektrotechnik)",
  "First applications to industry (Betriebstechnik / Automatisierung)":
    "Erste Bewerbungen in der Industrie (Betriebstechnik / Automatisierung)",
  "Application file ready, with the B2 certificate attached": "Bewerbungsmappe fertig, mit dem B2-Zertifikat",
  // Phase 5
  "Interview answers prepared and practised out loud (10 common questions)":
    "Antworten für das Vorstellungsgespräch vorbereitet und laut geübt (10 häufige Fragen)",
  "Only if the July B2 was not passed: retake in September / October":
    "Nur falls die B2-Prüfung im Juli nicht bestanden wurde: Wiederholung im September / Oktober",
  "At least 3–5 interviews": "Mindestens 3–5 Vorstellungsgespräche",
  "150+ applications (60% EGT / 30% BT-AT / 10% FISI)": "150+ Bewerbungen (60 % EGT / 30 % BT-AT / 10 % FISI)",
  "Contract signed": "Vertrag unterschrieben",
  // Phase 6
  "Employer starts the fast-track procedure (beschleunigtes Fachkräfteverfahren)":
    "Der Arbeitgeber leitet das beschleunigte Fachkräfteverfahren ein",
  "Certified translations": "Beglaubigte Übersetzungen",
  "Blocked account (Sperrkonto) if the training pay is below the amount the embassy requires (check the current figure in early 2028)":
    "Sperrkonto, falls die Ausbildungsvergütung unter dem Betrag liegt, den die Botschaft verlangt (aktuellen Betrag Anfang 2028 prüfen)",
  "Visa appointment at the embassy in Rabat (fast-track procedure: about 3 weeks after the pre-approval)":
    "Visumtermin bei der Botschaft in Rabat (beschleunigtes Verfahren: etwa 3 Wochen nach der Vorabzustimmung)",
  "Find housing (ask the employer for help)": "Wohnung finden (den Arbeitgeber um Hilfe bitten)",
  "International driving permit": "Internationaler Führerschein",
  "Ausbildung starts 🎉": "Die Ausbildung beginnt 🎉",
};

const DETAIL_DE: Record<string, string> = {
  "Due cards in both directions, first thing in the morning.": "Fällige Karten in beide Richtungen, gleich am Morgen.",
  "3 lessons (finish every exercise, aim ≥ 80%), then the rule and mixed exercises.":
    "3 Lektionen (alle Übungen machen, Ziel ≥ 80 %), dann die Regel und gemischte Übungen.",
  "2 lessons (finish every exercise, aim ≥ 80%), then the rule and mixed exercises.":
    "2 Lektionen (alle Übungen machen, Ziel ≥ 80 %), dann die Regel und gemischte Übungen.",
  "Timed text (20 min) → AI error list → fix it yourself → rewrite.":
    "Text mit Zeitlimit (20 min) → Fehlerliste der KI → selbst korrigieren → neu schreiben.",
  "Easy German, Nicos Weg re-watching, graded readers — German you mostly understand.":
    "Easy German, Nicos-Weg-Videos noch einmal ansehen, einfache Lektüren — Deutsch, das du fast ganz verstehst.",
  "Discord or a tandem partner. Ask them to stop you when you make a mistake and let you correct yourself; note your mistakes after.":
    "Discord oder Tandempartner. Bitte deinen Partner, dich bei einem Fehler zu stoppen und dich selbst korrigieren zu lassen; notiere danach deine Fehler.",
  "Shadow easy audio 10–15 min, then record a 4/3/2 talk and check it later.":
    "10–15 min Shadowing mit einfachem Audio, dann einen 4/3/2-Vortrag aufnehmen und später prüfen.",
  "15–20 new words in the evening, before sleep.": "15–20 neue Wörter am Abend, vor dem Schlafen.",
  "15 new words in the evening, before sleep.": "15 neue Wörter am Abend, vor dem Schlafen.",
  "Last B1 lessons (2 a day) until the course is finished.":
    "Die letzten B1-Lektionen (2 pro Tag), bis der Kurs fertig ist.",
  "Consolidate B1 grammar (Passiv, Konjunktiv II, Relativsätze), then start B2: Passiv mit Modalverben, Konjunktiv I (indirekte Rede), Nominalisierung, zweiteilige Konnektoren (je … desto, sowohl … als auch).":
    "B1-Grammatik festigen (Passiv, Konjunktiv II, Relativsätze), dann mit B2 beginnen: Passiv mit Modalverben, Konjunktiv I (indirekte Rede), Nominalisierung, zweiteilige Konnektoren (je … desto, sowohl … als auch).",
  "Goethe B1 writing tasks under time → AI error list → rewrite.":
    "Goethe-B1-Schreibaufgaben mit Zeitlimit → Fehlerliste der KI → neu schreiben.",
  "B1 level: podcasts, news in easy German, graded readers.":
    "B1-Niveau: Podcasts, Nachrichten in einfacher Sprache, einfache Lektüren.",
  "B1 speaking exam practice with a partner: plan something together, present a topic, answer questions. Record it.":
    "Training für die mündliche B1-Prüfung mit Partner: gemeinsam etwas planen, ein Thema präsentieren, Fragen beantworten. Nimm es auf.",
  "Shadowing, then a recorded 4/3/2 talk on an exam topic.":
    "Shadowing, dann ein aufgenommener 4/3/2-Vortrag zu einem Prüfungsthema.",
  "Goethe Modellsatz Lesen or Hören under time. Note your score (aim ≥ 70).":
    "Goethe-Modellsatz Lesen oder Hören mit Zeitlimit. Notiere dein Ergebnis (Ziel ≥ 70).",
  "Full timed Goethe B1 mock: Lesen (65 min) + Hören (40 min) + Schreiben (60 min). Replaces today's writing and input.":
    "Komplette Goethe-B1-Probeprüfung mit Zeitlimit: Lesen (65 min) + Hören (40 min) + Schreiben (60 min). Ersetzt an diesem Tag Schreiben und Input.",
  "Passiv mit Modalverben / Zustandspassiv, Konjunktiv I + Konjunktiv II der Vergangenheit, Relativsätze mit Präposition / was / wo(r)-, Nominalisierung, Partizipialattribute, Konnektoren — rule + exercises.":
    "Passiv mit Modalverben / Zustandspassiv, Konjunktiv I + Konjunktiv II der Vergangenheit, Relativsätze mit Präposition / was / wo(r)-, Nominalisierung, Partizipialattribute, Konnektoren — Regel + Übungen.",
  "B2 texts (opinion, formal letter) under time → AI error list → rewrite.":
    "B2-Texte (Meinung, formeller Brief) mit Zeitlimit → Fehlerliste der KI → neu schreiben.",
  "Native content: podcasts, news, YouTube, articles about work and technology.":
    "Originalmaterial: Podcasts, Nachrichten, YouTube, Artikel über Arbeit und Technik.",
  "B2 discussions with a partner (give and defend an opinion). Record it and correct the transcript with the AI.":
    "B2-Diskussionen mit Partner (Meinung sagen und begründen). Nimm es auf und korrigiere das Transkript mit der KI.",
  "Shadowing, then a recorded 4/3/2 talk.": "Shadowing, dann ein aufgenommener 4/3/2-Vortrag.",
  "Full Goethe B2 Modellsatz under time. Replaces today's writing and input.":
    "Kompletter Goethe-B2-Modellsatz mit Zeitlimit. Ersetzt an diesem Tag Schreiben und Input.",
  "One B2 module under time (Lesen, Hören or Schreiben). Note the score; aim ≥ 70 before booking on 24 May.":
    "Ein B2-Modul mit Zeitlimit (Lesen, Hören oder Schreiben). Notiere das Ergebnis; Ziel ≥ 70 vor der Anmeldung am 24. Mai.",
  "Fractions, %, rule of three, Ohm's law, logic series. One topic a day, then timed questions.":
    "Brüche, Prozente, Dreisatz, ohmsches Gesetz, Zahlenreihen. Ein Thema pro Tag, dann Aufgaben mit Zeitlimit.",
  "Something easy and fun in German. Light day.": "Etwas Leichtes und Lustiges auf Deutsch. Leichter Tag.",
};

const GOAL_DE: Record<string, string> = {
  "Finish Nicos Weg (A1–B1)": "Nicos Weg abschließen (A1–B1)",
  "Pass the Goethe B1 exam": "Goethe-Zertifikat B1 bestehen",
  "Pass the Goethe B2 exam": "Goethe-Zertifikat B2 bestehen",
  "Start the Ausbildung": "Die Ausbildung beginnen",
};

const pick = (map: Record<string, string>) => (lang: Lang, text: string) => (lang === "de" ? (map[text] ?? text) : text);

/** A phase name in the interface language. */
export const phaseName = pick(PHASE_DE);
/** A task title of the default list in the interface language; your own tasks stay as written. */
export const taskTitle = pick(TASK_DE);
/** The description of a default plan block in the interface language; your own stay as written. */
export const blockDetail = pick(DETAIL_DE);

/** A goal of the starting list in the interface language; your own goals stay as written. */
export const goalTitle = pick(GOAL_DE);

/** For checks: every English text that has a German version. */
export const PLAN_TEXT_KEYS = { phases: Object.keys(PHASE_DE), tasks: Object.keys(TASK_DE), details: Object.keys(DETAIL_DE) };
