// Initial data, taken from the Ausbildung plan (Dec 2026 → Aug 2028).

export type Category = "german" | "electrical" | "applications" | "visa";

export interface PhaseSeed {
  key: string;
  name: string;
  start: string;
  end: string;
  tasks: { title: string; category: Category; checkpoint?: boolean }[];
}

export const PHASES: PhaseSeed[] = [
  {
    key: "p1",
    name: "Phase 1 — A1",
    start: "2026-12-01",
    end: "2027-01-15",
    tasks: [
      { title: "Nicos Weg A1 — 3 lessons a day", category: "german" },
      { title: "Install Anki and start the daily routine", category: "german" },
      { title: "Get a grammar book (Menschen / Schritte international A1)", category: "german" },
      { title: "Find 2–3 regular speaking partners (Discord, Tandem / HelloTalk) who agree to correct you", category: "german" },
      { title: "DW A1 placement test", category: "german", checkpoint: true },
    ],
  },
  {
    key: "p2",
    name: "Phase 2 — A2",
    start: "2027-01-16",
    end: "2027-02-28",
    tasks: [
      { title: "Nicos Weg A2 — 2–3 lessons a day", category: "german" },
      { title: "Speaking partner 3× a week, and send one recorded talk a week to the AI for correction", category: "german" },
      { title: "Book the B1 exam (Goethe / telc) for end of April or May", category: "german" },
      { title: "Contact 5–10 electricians about a Praktikum (May–June)", category: "electrical" },
      { title: "DW A2 placement test", category: "german", checkpoint: true },
    ],
  },
  {
    key: "p3",
    name: "Phase 3 — B1 + exam prep",
    start: "2027-03-01",
    end: "2027-04-30",
    tasks: [
      { title: "Nicos Weg B1 — 2–3 lessons a day", category: "german" },
      { title: "From April: one Goethe B1 practice test every Saturday", category: "german" },
      { title: "Maths/electricity 30 min a day (fractions, %, rule of three, Ohm's law)", category: "electrical" },
      { title: "Confirm the Praktikum dates", category: "electrical" },
      { title: "Full B1 practice test passed comfortably", category: "german", checkpoint: true },
    ],
  },
  {
    key: "p4",
    name: "Phase 4 — B1 exam, B2 preparation + Praktikum",
    start: "2027-05-01",
    end: "2027-06-30",
    tasks: [
      { title: "Take the B1 exam (Goethe, 3–4 May 2027)", category: "german" },
      { title: "Electrical Praktikum (4 weeks)", category: "electrical" },
      { title: "Get a signed Praktikum certificate listing your tasks", category: "electrical" },
      { title: "B2 course book (Aspekte neu B2 / Sicher! B2) alongside the daily plan", category: "german" },
      { title: "Register for Goethe B2 (7–8 July session) when registration opens on 24 May", category: "german" },
      { title: "B2 mocks every Saturday from 1 June (aim ≥ 70 per module)", category: "german" },
      { title: "B1 certificate in hand + decide whether EGT is right for you", category: "german", checkpoint: true },
    ],
  },
  {
    key: "p5",
    name: "Phase 5 — B2 exam + application file",
    start: "2027-07-01",
    end: "2027-08-31",
    tasks: [
      { title: "Take the B2 exam (Goethe, 7–8 July 2027)", category: "german", checkpoint: true },
      { title: "B2 result (about 3 weeks after the exam); if a module failed, rebook only that module", category: "german" },
      { title: "German CV (Elektroniker version + FI version)", category: "applications" },
      { title: "Cover letters: EGT / Betriebstechnik / FI", category: "applications" },
      { title: "Simple translations of the Bac + YouCode certificate", category: "applications" },
      { title: "Electrical project (ESP32 + relay + web app), documented in German", category: "electrical" },
      { title: "Apply for an official evaluation of the Bac (Zeugnisanerkennungsstelle)", category: "applications" },
      { title: "Einstellungstest prep — 30 min a day", category: "electrical" },
      { title: "Jobbörse email alert (EGT, Betriebstechnik, Automatisierung)", category: "applications" },
      { title: "Watch the 60 shortlisted companies", category: "applications" },
      { title: "First applications to industry (Betriebstechnik / Automatisierung)", category: "applications" },
      { title: "Application file ready, with the B2 certificate attached", category: "applications", checkpoint: true },
    ],
  },
  {
    key: "p6",
    name: "Phase 6 — B2 exam + applications",
    start: "2027-09-01",
    end: "2028-02-29",
    tasks: [
      { title: "Only if the July B2 was not passed: retake in September / October", category: "german" },
      { title: "150+ applications (60% EGT / 30% BT-AT / 10% FISI)", category: "applications" },
      { title: "Practise interview answers out loud every week", category: "applications" },
      { title: "German 1–2h a day + maths/electricity", category: "german" },
      { title: "At least 3–5 interviews by December 2027", category: "applications", checkpoint: true },
      { title: "Contract signed (target: February 2028)", category: "applications", checkpoint: true },
    ],
  },
  {
    key: "p7",
    name: "Phase 7 — Visa and departure",
    start: "2028-03-01",
    end: "2028-08-31",
    tasks: [
      { title: "Employer starts the fast-track procedure (beschleunigtes Fachkräfteverfahren)", category: "visa" },
      { title: "Blocked account (Sperrkonto) if pay is under €1,048 a month", category: "visa" },
      { title: "Certified translations", category: "visa" },
      { title: "Visa appointment in Rabat (Auslandsportal → TLScontact)", category: "visa" },
      { title: "Find housing (ask the employer for help)", category: "visa" },
      { title: "International driving permit", category: "visa" },
      { title: "Ausbildung starts 🎉", category: "visa" },
    ],
  },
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
 * The default weekly plan, from the research report "Best way to learn a language" (about 27 h a week).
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

export const PLAN_VERSION = "5";

const P1_END = "2027-02-28"; // A1 → A2
const P2_START = "2027-03-01"; // B1 exam preparation
const NICOS_END = "2027-03-14"; // 15 lessons a week finishes A1–B1 around mid-March
const B2_GRAMMAR_START = "2027-03-15";
const P2_END = "2027-05-04"; // Goethe B1 exam session 3–4 May 2027
const P3_START = "2027-05-05"; // B2
const P3_MOCKS_BEFORE = "2027-05-31";
const P3_MOCKS = "2027-06-01"; // weekly B2 mocks from June, for the Goethe B2 session on 7–8 July 2027
const B2_EXAM = "2027-07-08";
const MON_FRI = "12345";
const MON_SAT = "123456";
const EVERY_DAY = "1234567";

export const PLAN_BLOCKS: PlanBlock[] = [
  // every phase
  { minutes: 20, activity: "Vokabeln (Wiederholung)", detail: "Due cards in both directions, first thing in the morning.", category: "anki", days: EVERY_DAY, from: null, until: null },

  // Phase 1: December – February (A1 → A2), about 27 h a week
  // 15 lessons a week: 3 on Mon/Wed/Fri, 2 on Tue/Thu/Sat (about 35 min per lesson with exercises)
  { minutes: 105, activity: "Nicos Weg + Grammatik", detail: "3 lessons (finish every exercise, aim ≥ 80%), then the rule and mixed exercises.", category: "nicos", days: "135", from: null, until: P1_END },
  { minutes: 70, activity: "Nicos Weg + Grammatik", detail: "2 lessons (finish every exercise, aim ≥ 80%), then the rule and mixed exercises.", category: "nicos", days: "246", from: null, until: P1_END },
  { minutes: 30, activity: "Schreiben", detail: "Timed text (20 min) → AI error list → fix it yourself → rewrite.", category: "schreiben", days: MON_SAT, from: null, until: P1_END },
  { minutes: 80, activity: "Hören & Lesen", detail: "Easy German, Nicos Weg re-watching, graded readers — German you mostly understand.", category: "hoeren", days: MON_SAT, from: null, until: P1_END },
  { minutes: 50, activity: "Sprechen mit Partner", detail: "Discord or a tandem partner. Ask them to stop you when you make a mistake and let you correct yourself; note your mistakes after.", category: "sprechen", days: "246", from: null, until: P1_END },
  { minutes: 40, activity: "Sprechen (Shadowing + 4/3/2)", detail: "Shadow easy audio 10–15 min, then record a 4/3/2 talk and check it later.", category: "sprechen", days: "135", from: null, until: P1_END },
  { minutes: 20, activity: "Vokabeln (neue Wörter)", detail: "15–20 new words in the evening, before sleep.", category: "anki", days: MON_SAT, from: null, until: P1_END },

  // Phase 2: March – 4 May (B1 exam preparation), about 27–28 h a week
  { minutes: 70, activity: "Nicos Weg + Grammatik", detail: "Last B1 lessons (2 a day) until the course is finished.", category: "nicos", days: MON_SAT, from: P2_START, until: NICOS_END },
  { minutes: 40, activity: "Grammatik (B2)", detail: "Start B2 grammar now: passive, Konjunktiv II, relative clauses. Keeps you moving while you do B1 mocks.", category: "grammatik", days: MON_SAT, from: B2_GRAMMAR_START, until: P2_END },
  { minutes: 45, activity: "Schreiben", detail: "Goethe B1 writing tasks under time → AI error list → rewrite.", category: "schreiben", days: MON_FRI, from: P2_START, until: P2_END },
  { minutes: 85, activity: "Hören & Lesen", detail: "B1 level: podcasts, news in easy German, graded readers.", category: "hoeren", days: MON_FRI, from: P2_START, until: P2_END },
  { minutes: 60, activity: "Sprechen mit Partner", detail: "B1 speaking exam practice with a partner: plan something together, present a topic, answer questions. Record it.", category: "sprechen", days: "246", from: P2_START, until: P2_END },
  { minutes: 40, activity: "Sprechen (Shadowing + 4/3/2)", detail: "Shadowing, then a recorded 4/3/2 talk on an exam topic.", category: "sprechen", days: "135", from: P2_START, until: P2_END },
  { minutes: 60, activity: "Prüfungstraining", detail: "Goethe Modellsatz Lesen or Hören under time. Note your score (aim ≥ 70).", category: "pruefung", days: "3", from: B2_GRAMMAR_START, until: P2_END },
  { minutes: 150, activity: "Prüfungstraining", detail: "Full timed mock: Lesen + Hören + Schreiben. Replaces today's writing and input.", category: "pruefung", days: "6", from: P2_START, until: P2_END },
  { minutes: 20, activity: "Vokabeln (neue Wörter)", detail: "15–20 new words in the evening, before sleep.", category: "anki", days: MON_SAT, from: P2_START, until: P2_END },

  // Phase 3: from 5 May (B2), about 27–28 h a week
  { minutes: 30, activity: "Grammatik (B2)", detail: "Passive, Konjunktiv II, relative clauses, connectors — rule + exercises.", category: "grammatik", days: MON_SAT, from: P3_START, until: null },
  { minutes: 45, activity: "Schreiben", detail: "B2 texts (opinion, formal letter) under time → AI error list → rewrite.", category: "schreiben", days: MON_FRI, from: P3_START, until: null },
  { minutes: 45, activity: "Schreiben", detail: "B2 texts (opinion, formal letter) under time → AI error list → rewrite.", category: "schreiben", days: "6", from: P3_START, until: P3_MOCKS_BEFORE },
  { minutes: 95, activity: "Hören & Lesen", detail: "Native content: podcasts, news, YouTube, articles about work and technology.", category: "hoeren", days: MON_FRI, from: P3_START, until: null },
  { minutes: 95, activity: "Hören & Lesen", detail: "Native content: podcasts, news, YouTube, articles about work and technology.", category: "hoeren", days: "6", from: P3_START, until: P3_MOCKS_BEFORE },
  { minutes: 60, activity: "Sprechen mit Partner", detail: "B2 discussions with a partner (give and defend an opinion). Record it and correct the transcript with the AI.", category: "sprechen", days: "246", from: P3_START, until: null },
  { minutes: 40, activity: "Sprechen (Shadowing + 4/3/2)", detail: "Shadowing, then a recorded 4/3/2 talk.", category: "sprechen", days: "135", from: P3_START, until: null },
  { minutes: 180, activity: "Prüfungstraining", detail: "Full Goethe B2 Modellsatz under time. Replaces today's writing and input.", category: "pruefung", days: "6", from: P3_MOCKS, until: null },
  { minutes: 60, activity: "Prüfungstraining", detail: "One B2 module under time (Lesen, Hören or Schreiben). Note the score; aim ≥ 70 before booking on 24 May.", category: "pruefung", days: "3", from: "2027-05-17", until: B2_EXAM },
  { minutes: 15, activity: "Vokabeln (neue Wörter)", detail: "15 new words in the evening, before sleep.", category: "anki", days: MON_SAT, from: P3_START, until: null },

  // Sunday: light day
  { minutes: 45, activity: "Leichter Input", detail: "Something easy and fun in German. Rest day.", category: "hoeren", days: "7", from: null, until: null },
];

export const DEFAULT_SETTINGS: Record<string, string> = {
  b1_exam_date: "2027-05-15",
  b2_exam_date: "2027-07-07",
  ausbildung_start: "2028-08-01",
  daily_goal_minutes: "300",
  streak_min_minutes: "60",
  nicos_total_lessons: "228",
  nicos_done_before: "0",
  nicos_target_date: "2027-03-15",
  current_level: "A1",
  explanation_language: "English",
  ui_language: "de",
  new_cards_per_day: "20",
};
