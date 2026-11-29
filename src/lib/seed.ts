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
      { title: "Find a tutor (italki / Preply) or a tandem partner", category: "german" },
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
      { title: "Tutor 2× a week", category: "german" },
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
    name: "Phase 4 — B1 exam + Praktikum",
    start: "2027-05-01",
    end: "2027-06-30",
    tasks: [
      { title: "Take the B1 exam", category: "german" },
      { title: "Electrical Praktikum (4 weeks)", category: "electrical" },
      { title: "Get a signed Praktikum certificate listing your tasks", category: "electrical" },
      { title: "Start B2 (Aspekte neu B2 / Sicher! B2) — 2–3h a day", category: "german" },
      { title: "B1 certificate in hand + decide whether EGT is right for you", category: "german", checkpoint: true },
    ],
  },
  {
    key: "p5",
    name: "Phase 5 — B2 + application file",
    start: "2027-07-01",
    end: "2027-08-31",
    tasks: [
      { title: "B2: 4h a day + Goethe B2 practice tests from August", category: "german" },
      { title: "German CV (Elektroniker version + FI version)", category: "applications" },
      { title: "Cover letters: EGT / Betriebstechnik / FI", category: "applications" },
      { title: "Simple translations of the Bac + YouCode certificate", category: "applications" },
      { title: "Electrical project (ESP32 + relay + web app), documented in German", category: "electrical" },
      { title: "Apply for an official evaluation of the Bac (Zeugnisanerkennungsstelle)", category: "applications" },
      { title: "Einstellungstest prep — 30 min a day", category: "electrical" },
      { title: "Jobbörse email alert (EGT, Betriebstechnik, Automatisierung)", category: "applications" },
      { title: "Watch the 60 shortlisted companies", category: "applications" },
      { title: "First applications to industry (Betriebstechnik / Automatisierung)", category: "applications" },
      { title: "Application file ready + B2 practice tests close to passing", category: "applications", checkpoint: true },
    ],
  },
  {
    key: "p6",
    name: "Phase 6 — B2 exam + applications",
    start: "2027-09-01",
    end: "2028-02-29",
    tasks: [
      { title: "B2 exam in September (or Nov–Dec if not ready)", category: "german" },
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

export const DAILY_BLOCKS: { start: string; end: string; activity: string; detail: string; category: StudyCategory }[] = [
  { start: "09:00", end: "10:30", activity: "Nicos Weg", detail: "2–3 lessons with all the exercises", category: "nicos" },
  { start: "10:45", end: "11:15", activity: "Grammatik", detail: "Today's grammar point (book + exercises)", category: "grammatik" },
  { start: "11:15", end: "11:35", activity: "Vokabeln", detail: "Review the due cards in the vocabulary trainer", category: "anki" },
  { start: "11:35", end: "12:00", activity: "Schreiben", detail: "5–10 sentences, corrected by the AI", category: "schreiben" },
  { start: "14:00", end: "14:45", activity: "Hören", detail: "Easy German (with subtitles) or a podcast", category: "hoeren" },
  { start: "14:45", end: "15:00", activity: "Laut lesen", detail: "Read a short text aloud (pronunciation)", category: "lesen" },
  { start: "17:00", end: "18:00", activity: "Sprechen", detail: "Discord / tutor / tandem partner", category: "sprechen" },
];

export const DEFAULT_SETTINGS: Record<string, string> = {
  b1_exam_date: "2027-05-15",
  b2_exam_date: "2027-09-15",
  ausbildung_start: "2028-08-01",
  daily_goal_minutes: "300",
  streak_min_minutes: "60",
  nicos_total_lessons: "228",
  nicos_target_date: "2027-03-15",
  current_level: "A1",
  explanation_language: "English",
  ui_language: "de",
};
