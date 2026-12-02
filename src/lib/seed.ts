// Initial data, taken from the Ausbildung plan (Dec 2026 → Aug 2028).

export interface PhaseSeed {
  key: string;
  name: string;
  start: string;
  end: string;
}

// The phases of the plan. They are not shown as a list any more: the weekly review uses the current
// phase's name, and the daily plan blocks follow the same dates (see PLAN_BLOCKS).
export const PHASES: PhaseSeed[] = [
  { key: "ph1", name: "Phase 1 — A1 → A2 (Nicos Weg)", start: "2026-12-01", end: "2027-02-28" },
  { key: "ph2", name: "Phase 2 — B1 + B1 exam", start: "2027-03-01", end: "2027-05-04" },
  { key: "ph3", name: "Phase 3 — B2 + Praktikum", start: "2027-05-05", end: "2027-07-08" },
  { key: "ph4", name: "Phase 4 — Application file", start: "2027-07-09", end: "2027-08-31" },
  { key: "ph5", name: "Phase 5 — Applications", start: "2027-09-01", end: "2028-02-29" },
  { key: "ph6", name: "Phase 6 — Visa and departure", start: "2028-03-01", end: "2028-08-31" },
];

export type Category = "german" | "electrical" | "applications" | "visa";

/**
 * The starting task list: only the next important steps, so the list stays short. Later steps
 * (applications, visa…) are added by hand when they matter. Titles are stored in English;
 * plan-text.ts shows them in German.
 */
export const START_TASKS: { title: string; due: string; category: Category }[] = [
  { title: "Get a grammar book (Menschen / Schritte international A1–A2)", due: "2026-12-13", category: "german" },
  { title: "Find 2–3 regular speaking partners (Discord, Tandem / HelloTalk) who agree to correct you", due: "2026-12-20", category: "german" },
  { title: "DW A1 placement test", due: "2027-01-07", category: "german" },
  { title: "Contact 5–10 electricians about a Praktikum (May–June)", due: "2027-01-31", category: "electrical" },
  { title: "DW A2 placement test", due: "2027-02-11", category: "german" },
  { title: "Book the Goethe B1 exam (3–4 May 2027)", due: "2027-02-15", category: "german" },
  { title: "First full B1 mock under time (note the score of each module)", due: "2027-03-06", category: "german" },
  { title: "Confirm the Praktikum dates", due: "2027-03-31", category: "electrical" },
  { title: "Register for Goethe B2 (7–8 July) when registration opens on 24 May", due: "2027-05-24", category: "german" },
];

/**
 * The starting goals. A goal with a setting takes its date from that setting (used elsewhere too,
 * e.g. the Nicos Weg pace and the AI coach), so there is one place to change it: the goal.
 * progress "nicos": the goal shows the Nicos Weg lesson count.
 */
export const START_GOALS: { title: string; setting: string; progress?: "nicos" }[] = [
  { title: "Finish Nicos Weg (A1–B1)", setting: "nicos_target_date", progress: "nicos" },
  { title: "Pass the Goethe B1 exam", setting: "b1_exam_date" },
  { title: "Pass the Goethe B2 exam", setting: "b2_exam_date" },
  { title: "Start the Ausbildung", setting: "ausbildung_start" },
];

// Study categories used by the timer and the daily plan.
export const STUDY_CATEGORIES = [
  { key: "nicos", label: "Nicos Weg", german: true },
  { key: "grammatik", label: "Grammatik", german: true },
  { key: "anki", label: "Vokabeln", german: true },
  { key: "schreiben", label: "Schreiben", german: true },
  { key: "hoeren", label: "Hören", german: true },
  { key: "sprechen", label: "Sprechen", german: true },
  { key: "lesen", label: "Lesen", german: true },
  { key: "pruefung", label: "Prüfung (practice tests)", german: true },
  { key: "mathe", label: "Mathe / Elektro", german: false },
  { key: "it", label: "IT", german: false },
  { key: "bewerbung", label: "Bewerbung", german: false },
] as const;

export type StudyCategory = (typeof STUDY_CATEGORIES)[number]["key"];

/**
 * The default weekly plan, from the research report "Best way to learn a language" (about 28–30 h a week).
 * `days` lists ISO weekdays (1 = Monday … 7 = Sunday). `from` / `until` limit a block to one phase of the plan:
 * Dec–Feb (A1 → A2), Mar–early May (B1 exam preparation), then B2 with mocks from June for the July B2 exam.
 * Six full days and a light Sunday.
 * `minutes` is the suggested time; the time really spent is logged each day.
 */
export interface PlanBlock {
  minutes: number;
  activity: string;
  detail: string;
  category: StudyCategory;
  days: string;
  from: string | null;
  until: string | null;
}

export const PLAN_VERSION = "7";

const P1_END = "2027-02-28"; // A1 → A2
const P2_START = "2027-03-01"; // B1 exam preparation
const NICOS_END = "2027-03-20"; // 15 lessons a week, then 2 a day from March: lesson 228 on 20 March
const B2_GRAMMAR_START = "2027-03-22";
const P2_END = "2027-05-04"; // Goethe B1 exam session 3–4 May 2027
const P3_START = "2027-05-05"; // B2
const P3_MOCKS_BEFORE = "2027-05-31";
const P3_MOCKS = "2027-06-01"; // weekly B2 mocks from June, for the Goethe B2 session on 7–8 July 2027
const B2_EXAM = "2027-07-08";
const AFTER_B2 = "2027-07-09"; // application file + Einstellungstest preparation
const MON_FRI = "12345";
const MON_SAT = "123456";
const EVERY_DAY = "1234567";

export const PLAN_BLOCKS: PlanBlock[] = [
  // every phase
  { minutes: 20, activity: "Vokabeln (Wiederholung)", detail: "Due cards in both directions, first thing in the morning.", category: "anki", days: EVERY_DAY, from: null, until: null },

  // Phase 1: December – February (A1 → A2), about 29 h a week
  // 15 lessons a week: 3 on Mon/Wed/Fri, 2 on Tue/Thu/Sat (about 35 min per lesson with exercises)
  { minutes: 105, activity: "Nicos Weg + Grammatik", detail: "3 lessons (finish every exercise, aim ≥ 80%), then the rule and mixed exercises.", category: "nicos", days: "135", from: null, until: P1_END },
  { minutes: 70, activity: "Nicos Weg + Grammatik", detail: "2 lessons (finish every exercise, aim ≥ 80%), then the rule and mixed exercises.", category: "nicos", days: "246", from: null, until: P1_END },
  { minutes: 30, activity: "Schreiben", detail: "Timed text (20 min) → AI error list → fix it yourself → rewrite.", category: "schreiben", days: MON_SAT, from: null, until: P1_END },
  { minutes: 80, activity: "Hören & Lesen", detail: "Easy German, Nicos Weg re-watching, graded readers — German you mostly understand.", category: "hoeren", days: MON_SAT, from: null, until: P1_END },
  { minutes: 50, activity: "Sprechen mit Partner", detail: "Discord or a tandem partner. Ask them to stop you when you make a mistake and let you correct yourself; note your mistakes after.", category: "sprechen", days: "246", from: null, until: P1_END },
  { minutes: 40, activity: "Sprechen (Shadowing + 4/3/2)", detail: "Shadow easy audio 10–15 min, then record a 4/3/2 talk and check it later.", category: "sprechen", days: "135", from: null, until: P1_END },
  { minutes: 20, activity: "Vokabeln (neue Wörter)", detail: "15–20 new words in the evening, before sleep.", category: "anki", days: MON_SAT, from: null, until: P1_END },

  // Phase 2: March – 4 May (B1 exam preparation), about 28–30 h a week
  { minutes: 70, activity: "Nicos Weg + Grammatik", detail: "Last B1 lessons (2 a day) until the course is finished.", category: "nicos", days: MON_SAT, from: P2_START, until: NICOS_END },
  { minutes: 40, activity: "Grammatik (B1 → B2)", detail: "Consolidate B1 grammar (Passiv, Konjunktiv II, Relativsätze), then start B2: Passiv mit Modalverben, Konjunktiv I (indirekte Rede), Nominalisierung, zweiteilige Konnektoren (je … desto, sowohl … als auch).", category: "grammatik", days: MON_SAT, from: B2_GRAMMAR_START, until: P2_END },
  { minutes: 45, activity: "Schreiben", detail: "Goethe B1 writing tasks under time → AI error list → rewrite.", category: "schreiben", days: MON_FRI, from: P2_START, until: P2_END },
  { minutes: 85, activity: "Hören & Lesen", detail: "B1 level: podcasts, news in easy German, graded readers.", category: "hoeren", days: MON_FRI, from: P2_START, until: P2_END },
  { minutes: 60, activity: "Sprechen mit Partner", detail: "B1 speaking exam practice with a partner: plan something together, present a topic, answer questions. Record it.", category: "sprechen", days: "246", from: P2_START, until: P2_END },
  { minutes: 40, activity: "Sprechen (Shadowing + 4/3/2)", detail: "Shadowing, then a recorded 4/3/2 talk on an exam topic.", category: "sprechen", days: "135", from: P2_START, until: P2_END },
  { minutes: 60, activity: "Prüfungstraining", detail: "Goethe Modellsatz Lesen or Hören under time. Note your score (aim ≥ 70).", category: "pruefung", days: "3", from: B2_GRAMMAR_START, until: P2_END },
  { minutes: 165, activity: "Prüfungstraining", detail: "Full timed Goethe B1 mock: Lesen (65 min) + Hören (40 min) + Schreiben (60 min). Replaces today's writing and input.", category: "pruefung", days: "6", from: P2_START, until: P2_END },
  { minutes: 20, activity: "Vokabeln (neue Wörter)", detail: "15–20 new words in the evening, before sleep.", category: "anki", days: MON_SAT, from: P2_START, until: P2_END },

  // Phase 3: from 5 May (B2), about 27–28 h a week
  { minutes: 30, activity: "Grammatik (B2)", detail: "Passiv mit Modalverben / Zustandspassiv, Konjunktiv I + Konjunktiv II der Vergangenheit, Relativsätze mit Präposition / was / wo(r)-, Nominalisierung, Partizipialattribute, Konnektoren — rule + exercises.", category: "grammatik", days: MON_SAT, from: P3_START, until: null },
  { minutes: 45, activity: "Schreiben", detail: "B2 texts (opinion, formal letter) under time → AI error list → rewrite.", category: "schreiben", days: MON_FRI, from: P3_START, until: null },
  { minutes: 45, activity: "Schreiben", detail: "B2 texts (opinion, formal letter) under time → AI error list → rewrite.", category: "schreiben", days: "6", from: P3_START, until: P3_MOCKS_BEFORE },
  { minutes: 95, activity: "Hören & Lesen", detail: "Native content: podcasts, news, YouTube, articles about work and technology.", category: "hoeren", days: MON_FRI, from: P3_START, until: null },
  { minutes: 95, activity: "Hören & Lesen", detail: "Native content: podcasts, news, YouTube, articles about work and technology.", category: "hoeren", days: "6", from: P3_START, until: P3_MOCKS_BEFORE },
  { minutes: 60, activity: "Sprechen mit Partner", detail: "B2 discussions with a partner (give and defend an opinion). Record it and correct the transcript with the AI.", category: "sprechen", days: "246", from: P3_START, until: null },
  { minutes: 40, activity: "Sprechen (Shadowing + 4/3/2)", detail: "Shadowing, then a recorded 4/3/2 talk.", category: "sprechen", days: "135", from: P3_START, until: null },
  { minutes: 180, activity: "Prüfungstraining", detail: "Full Goethe B2 Modellsatz under time. Replaces today's writing and input.", category: "pruefung", days: "6", from: P3_MOCKS, until: null },
  { minutes: 60, activity: "Prüfungstraining", detail: "One B2 module under time (Lesen, Hören or Schreiben). Note the score; aim ≥ 70 before booking on 24 May.", category: "pruefung", days: "3", from: P3_START, until: B2_EXAM },
  { minutes: 15, activity: "Vokabeln (neue Wörter)", detail: "15 new words in the evening, before sleep.", category: "anki", days: MON_SAT, from: P3_START, until: null },

  // After the B2 exam: Einstellungstest preparation (the tests check maths, logic and basic electricity)
  { minutes: 30, activity: "Mathe / Elektro (Einstellungstest)", detail: "Fractions, %, rule of three, Ohm's law, logic series. One topic a day, then timed questions.", category: "mathe", days: MON_FRI, from: AFTER_B2, until: null },

  // Sunday: light day
  { minutes: 45, activity: "Leichter Input", detail: "Something easy and fun in German. Light day.", category: "hoeren", days: "7", from: null, until: null },
];

export const DEFAULT_SETTINGS: Record<string, string> = {
  b1_exam_date: "2027-05-03",
  b2_exam_date: "2027-07-07",
  ausbildung_start: "2028-08-01",
  daily_goal_minutes: "300",
  streak_min_minutes: "60",
  nicos_total_lessons: "228",
  nicos_done_before: "0",
  nicos_target_date: "2027-03-20",
  current_level: "A1",
  explanation_language: "English",
  ui_language: "de",
  new_cards_per_day: "20",
};
