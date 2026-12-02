// Initial data, taken from the Ausbildung plan (Dec 2026 → Aug 2028).

export type Category = "german" | "electrical" | "applications" | "visa";

/**
 * Milestones the app can check from its own data tick themselves (see syncAutoTasks in db.ts):
 * routine: 10+ words and a first review · nicos_*: Nicos Weg lesson count · first_mock: a practice test of 2 h+.
 */
export const AUTO_KEYS = ["routine", "nicos_a1", "nicos_a2", "nicos_b1", "first_mock"] as const;
export type AutoKey = (typeof AUTO_KEYS)[number];

/** Lesson where each Nicos Weg level ends: an estimate of a third of the course per level. */
export function nicosLevelEnds(total: number): Record<"nicos_a1" | "nicos_a2" | "nicos_b1", number> {
  return { nicos_a1: Math.round(total / 3), nicos_a2: Math.round((total * 2) / 3), nicos_b1: total };
}

export interface PhaseSeed {
  key: string;
  name: string;
  start: string;
  end: string;
  /**
   * One-off milestones only. Daily habits (lessons, vocabulary, speaking…) live in the weekly plan
   * (PLAN_BLOCKS), which tracks them day by day.
   */
  tasks: { title: string; category: Category; due: string; checkpoint?: boolean; replaces?: string[]; auto?: AutoKey }[];
}

/** Bump when PHASES changes: the Tasks page then offers to update the task list. */
export const TASKS_VERSION = "5";

// Phases follow the weekly plan: Dec–Feb A1 → A2, March to the B1 exam on 3–4 May 2027,
// B2 until the exam on 7–8 July 2027, then applications. Nicos Weg dates follow the weekly plan from 1 Dec:
// 15 lessons a week until February, then 2 a day (Mon–Sat) → lesson 76 on 5 Jan, 152 on 9 Feb, 228 on 20 Mar.
export const PHASES: PhaseSeed[] = [
  {
    key: "ph1",
    name: "Phase 1 — A1 → A2 (Nicos Weg)",
    start: "2026-12-01",
    end: "2027-02-28",
    tasks: [
      { title: "Set up the daily routine in the app: vocabulary every morning, new words every evening", category: "german", due: "2026-12-06", replaces: ["Install Anki and start the daily routine"], auto: "routine" },
      { title: "Get a grammar book (Menschen / Schritte international A1–A2)", category: "german", due: "2026-12-13", replaces: ["Get a grammar book (Menschen / Schritte international A1)"] },
      { title: "Find 2–3 regular speaking partners (Discord, Tandem / HelloTalk) who agree to correct you", category: "german", due: "2026-12-20" },
      { title: "Nicos Weg A1 finished", category: "german", due: "2027-01-05", replaces: ["Nicos Weg A1 finished + DW A1 placement test"], auto: "nicos_a1" },
      { title: "DW A1 placement test", category: "german", due: "2027-01-07", checkpoint: true, replaces: ["Nicos Weg A1 finished + DW A1 placement test"] },
      { title: "Contact 5–10 electricians about a Praktikum (May–June)", category: "electrical", due: "2027-01-31" },
      { title: "Nicos Weg A2 finished", category: "german", due: "2027-02-09", replaces: ["Nicos Weg A2 finished + DW A2 placement test"], auto: "nicos_a2" },
      { title: "DW A2 placement test", category: "german", due: "2027-02-11", checkpoint: true, replaces: ["Nicos Weg A2 finished + DW A2 placement test"] },
      { title: "Book the Goethe B1 exam (3–4 May 2027)", category: "german", due: "2027-02-15", replaces: ["Book the B1 exam (Goethe / telc) for end of April or May"] },
    ],
  },
  {
    key: "ph2",
    name: "Phase 2 — B1 + B1 exam",
    start: "2027-03-01",
    end: "2027-05-04",
    tasks: [
      { title: "First full B1 mock under time (note the score of each module)", category: "german", due: "2027-03-06", auto: "first_mock" },
      { title: "Nicos Weg B1 finished", category: "german", due: "2027-03-20", checkpoint: true, auto: "nicos_b1" },
      { title: "Confirm the Praktikum dates", category: "electrical", due: "2027-03-31" },
      { title: "Full B1 mock passed comfortably (≥ 70 in every module)", category: "german", due: "2027-04-24", checkpoint: true, replaces: ["Full B1 practice test passed comfortably"] },
      { title: "Take the Goethe B1 exam (3–4 May 2027)", category: "german", due: "2027-05-04", checkpoint: true, replaces: ["Take the B1 exam (Goethe, 3–4 May 2027)"] },
    ],
  },
  {
    key: "ph3",
    name: "Phase 3 — B2 + Praktikum",
    start: "2027-05-05",
    end: "2027-07-08",
    tasks: [
      { title: "B2 course book (Aspekte neu B2 / Sicher! B2)", category: "german", due: "2027-05-09", replaces: ["B2 course book (Aspekte neu B2 / Sicher! B2) alongside the daily plan"] },
      { title: "Register for Goethe B2 (7–8 July) when registration opens on 24 May", category: "german", due: "2027-05-24", replaces: ["Register for Goethe B2 (7–8 July session) when registration opens on 24 May"] },
      { title: "B1 certificate in hand + decide whether EGT is right for you", category: "german", due: "2027-06-15", checkpoint: true },
      { title: "Electrical Praktikum (4 weeks)", category: "electrical", due: "2027-06-30" },
      { title: "Get a signed Praktikum certificate listing your tasks", category: "electrical", due: "2027-06-30" },
      { title: "Take the Goethe B2 exam (7–8 July 2027)", category: "german", due: "2027-07-08", checkpoint: true, replaces: ["Take the B2 exam (Goethe, 7–8 July 2027)"] },
    ],
  },
  {
    key: "ph4",
    name: "Phase 4 — Application file",
    start: "2027-07-09",
    end: "2027-08-31",
    tasks: [
      { title: "Jobbörse email alert (EGT, Betriebstechnik, Automatisierung)", category: "applications", due: "2027-07-18" },
      { title: "German CV (Elektroniker version + FI version)", category: "applications", due: "2027-07-25" },
      { title: "B2 result (about 3 weeks after the exam); if a module failed, rebook only that module", category: "german", due: "2027-07-31" },
      { title: "Apply for an official evaluation of the Bac (Zeugnisanerkennungsstelle)", category: "applications", due: "2027-07-31" },
      { title: "Cover letters: EGT / Betriebstechnik / FI", category: "applications", due: "2027-08-08" },
      { title: "Simple translations of the Bac + YouCode certificate", category: "applications", due: "2027-08-08" },
      { title: "Watch the 60 shortlisted companies (career pages, start dates)", category: "applications", due: "2027-08-15", replaces: ["Watch the 60 shortlisted companies"] },
      { title: "Electrical project (ESP32 + relay + web app), documented in German", category: "electrical", due: "2027-08-31" },
      { title: "One full Einstellungstest practice test (maths, logic, electricity)", category: "electrical", due: "2027-08-31", replaces: ["Einstellungstest prep — 30 min a day"] },
      { title: "First applications to industry (Betriebstechnik / Automatisierung)", category: "applications", due: "2027-08-31" },
      { title: "Application file ready, with the B2 certificate attached", category: "applications", due: "2027-08-31", checkpoint: true },
    ],
  },
  {
    key: "ph5",
    name: "Phase 5 — Applications",
    start: "2027-09-01",
    end: "2028-02-29",
    tasks: [
      { title: "Interview answers prepared and practised out loud (10 common questions)", category: "applications", due: "2027-10-15", replaces: ["Practise interview answers out loud every week"] },
      { title: "Only if the July B2 was not passed: retake in September / October", category: "german", due: "2027-10-31" },
      { title: "At least 3–5 interviews", category: "applications", due: "2027-12-31", checkpoint: true, replaces: ["At least 3–5 interviews by December 2027"] },
      { title: "150+ applications (60% EGT / 30% BT-AT / 10% FISI)", category: "applications", due: "2028-01-31" },
      { title: "Contract signed", category: "applications", due: "2028-02-29", checkpoint: true, replaces: ["Contract signed (target: February 2028)"] },
    ],
  },
  {
    key: "ph6",
    name: "Phase 6 — Visa and departure",
    start: "2028-03-01",
    end: "2028-08-31",
    tasks: [
      { title: "Employer starts the fast-track procedure (beschleunigtes Fachkräfteverfahren)", category: "visa", due: "2028-03-31" },
      // The employer needs the documents (with translations) to start the fast-track procedure.
      { title: "Certified translations", category: "visa", due: "2028-03-15" },
      { title: "Blocked account (Sperrkonto) if the training pay is below the amount the embassy requires (check the current figure in early 2028)", category: "visa", due: "2028-04-30", replaces: ["Blocked account (Sperrkonto) if pay is under €1,048 a month"] },
      { title: "Visa appointment at the embassy in Rabat (fast-track procedure: about 3 weeks after the pre-approval)", category: "visa", due: "2028-05-15", replaces: ["Visa appointment in Rabat (Auslandsportal → TLScontact)"] },
      { title: "Find housing (ask the employer for help)", category: "visa", due: "2028-07-15" },
      { title: "International driving permit", category: "visa", due: "2028-07-15" },
      { title: "Ausbildung starts 🎉", category: "visa", due: "2028-08-01", checkpoint: true },
    ],
  },
];

/** Old phase keys (task list version 1) → new phase, for tasks kept when the list is updated. */
export const OLD_PHASE_KEYS: Record<string, string> = {
  p1: "ph1",
  p2: "ph1",
  p3: "ph2",
  p4: "ph3",
  p5: "ph4",
  p6: "ph5",
  p7: "ph6",
};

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
