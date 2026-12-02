// Writing tasks in the format of the Goethe-Zertifikat B1 and B2 (Schreiben).
// The situations are written for this app (not taken from a Modellsatz). They stay in German in both
// interface languages: they are part of the exercise.
//
// Goethe B1 Schreiben (60 min): Teil 1 informal email ~80 words (20 min), Teil 2 opinion in a forum
// ~80 words (25 min), Teil 3 short semi-formal message ~40 words (15 min).
// Goethe B2 Schreiben (75 min): Teil 1 forum post ~150 words (50 min), Teil 2 formal message ~100 words (25 min).

export interface WritingPrompt {
  situation: string;
  points: string[];
}

export interface WritingTask {
  id: string;
  exam: "B1" | "B2";
  part: number;
  /** Text type, in German and English. */
  type: { de: string; en: string };
  words: number;
  minutes: number;
  register: "du" | "Sie";
  prompts: WritingPrompt[];
}

export const WRITING_TASKS: WritingTask[] = [
  {
    id: "b1-1",
    exam: "B1",
    part: 1,
    type: { de: "E-Mail an Freund/in", en: "email to a friend" },
    words: 80,
    minutes: 20,
    register: "du",
    prompts: [
      {
        situation: "Du bist vor einem Monat in eine neue Wohnung umgezogen. Schreib deiner Freundin Lena.",
        points: ["Beschreib die neue Wohnung.", "Erzähl, was beim Umzug passiert ist.", "Lade sie ein und schlag einen Termin vor."],
      },
      {
        situation: "Du hast letzte Woche ein Praktikum in einem Elektrobetrieb angefangen. Schreib deinem Freund Jonas.",
        points: ["Erzähl, was du dort machst.", "Beschreib deine Kollegen.", "Frag ihn nach seinen Plänen für den Sommer."],
      },
      {
        situation: "Dein Freund Karim hatte Geburtstag, aber du konntest nicht zur Feier kommen. Schreib ihm.",
        points: ["Entschuldige dich und erklär, warum du nicht kommen konntest.", "Frag, wie die Feier war.", "Schlag ein Treffen vor."],
      },
    ],
  },
  {
    id: "b1-2",
    exam: "B1",
    part: 2,
    type: { de: "Meinung im Forum", en: "opinion in a forum" },
    words: 80,
    minutes: 25,
    register: "du",
    prompts: [
      {
        situation: "In einem Online-Forum diskutieren Leute über die Frage: „Sollen Kinder schon in der Grundschule ein eigenes Handy haben?“",
        points: ["Sag deine Meinung.", "Begründe sie.", "Nenn ein Beispiel aus deiner Erfahrung."],
      },
      {
        situation: "In einem Online-Forum diskutieren Leute über die Frage: „Ist eine Ausbildung heute besser als ein Studium?“",
        points: ["Sag deine Meinung.", "Begründe sie.", "Nenn ein Beispiel aus deiner Erfahrung."],
      },
      {
        situation: "In einem Online-Forum diskutieren Leute über die Frage: „Lebt man in der Stadt besser als auf dem Land?“",
        points: ["Sag deine Meinung.", "Begründe sie.", "Nenn ein Beispiel aus deiner Erfahrung."],
      },
    ],
  },
  {
    id: "b1-3",
    exam: "B1",
    part: 3,
    type: { de: "kurze Nachricht (Sie)", en: "short message (Sie)" },
    words: 40,
    minutes: 15,
    register: "Sie",
    prompts: [
      {
        situation: "Du hast morgen einen Termin bei deinem Deutschlehrer, Herrn Wagner, aber du kannst nicht kommen.",
        points: ["Entschuldige dich höflich und nenn den Grund.", "Schlag einen neuen Termin vor."],
      },
      {
        situation: "Du hast nächsten Montag einen Arzttermin und kannst nicht im Praktikumsbetrieb sein. Schreib deiner Chefin, Frau Becker.",
        points: ["Entschuldige dich höflich und nenn den Grund.", "Sag, wann du die Arbeit nachholen kannst."],
      },
      {
        situation: "Deine Nachbarin, Frau Schulz, hat dich für Samstag zum Kaffee eingeladen. Du kannst leider nicht.",
        points: ["Bedank dich für die Einladung.", "Sag höflich ab und nenn den Grund."],
      },
    ],
  },
  {
    id: "b2-1",
    exam: "B2",
    part: 1,
    type: { de: "Forumsbeitrag", en: "forum post" },
    words: 150,
    minutes: 50,
    register: "du",
    prompts: [
      {
        situation: "In einem Online-Forum geht es um das Thema „Homeoffice – die Zukunft der Arbeit?“",
        points: [
          "Äußere deine Meinung zum Homeoffice.",
          "Nenn Vorteile für Arbeitnehmer.",
          "Nenn Probleme, die entstehen können.",
          "Beschreib, wie das in deinem Heimatland ist.",
        ],
      },
      {
        situation: "In einem Online-Forum geht es um das Thema „Fachkräfte aus dem Ausland – eine Chance für Deutschland?“",
        points: [
          "Äußere deine Meinung.",
          "Nenn Gründe, warum Menschen zum Arbeiten nach Deutschland kommen.",
          "Beschreib Schwierigkeiten am Anfang.",
          "Mach Vorschläge, wie Betriebe helfen können.",
        ],
      },
      {
        situation: "In einem Online-Forum geht es um das Thema „Sollen Handys im Unterricht verboten werden?“",
        points: [
          "Äußere deine Meinung.",
          "Nenn Vorteile eines Verbots.",
          "Nenn Nachteile eines Verbots.",
          "Beschreib, wie das an deiner Schule war.",
        ],
      },
    ],
  },
  {
    id: "b2-2",
    exam: "B2",
    part: 2,
    type: { de: "formelle Nachricht (Sie)", en: "formal message (Sie)" },
    words: 100,
    minutes: 25,
    register: "Sie",
    prompts: [
      {
        situation:
          "Du machst ein Praktikum in einem Elektrobetrieb. Am Donnerstag ist ein wichtiges Treffen mit einem Kunden, aber du bist an diesem Tag auf einer Schulung. Schreib deinem Vorgesetzten, Herrn Krüger.",
        points: ["Entschuldige dich.", "Erklär den Grund.", "Schlag eine Lösung vor.", "Biete Hilfe bei der Vorbereitung an."],
      },
      {
        situation:
          "Deine Firma organisiert ein Sommerfest, und du bist im Organisationsteam. Schreib Frau Hoffmann aus der Personalabteilung.",
        points: ["Bedank dich für ihre E-Mail.", "Nenn Ideen für das Programm.", "Frag nach dem Budget.", "Schlag einen Termin für ein Treffen vor."],
      },
      {
        situation:
          "Du hast über ein Online-Portal einen Kurs „Elektrotechnik für Einsteiger“ gebucht, aber der Kurs entsprach nicht der Beschreibung. Schreib an den Kundenservice.",
        points: ["Beschreib das Problem.", "Erklär, was in der Beschreibung stand.", "Sag, was du erwartest.", "Bitte um eine schnelle Antwort."],
      },
    ],
  },
];

export function findWritingTask(id: string): WritingTask | undefined {
  return WRITING_TASKS.find((t) => t.id === id);
}

/** The task as one text, stored as the topic of the writing. */
export function promptText(p: WritingPrompt): string {
  return `${p.situation}\n${p.points.map((x) => `– ${x}`).join("\n")}`;
}
