import "server-only";
import { z } from "zod";
import { AiError, generateStructured, learnerLines, learnerProfile } from "./ai";
import type { WordData } from "./answers";
import type { DrillItem, ReviewAction, WeekStats } from "./learning";

// =====================================================================
// Mistake drills
// =====================================================================

export const DRILL_SIZE = 10;

const DrillSchema = z.object({
  title: z.string().describe("Short title of the exercise set, in German."),
  rule: z.string().describe("The rule being practised, explained in 2-4 short sentences with one example."),
  items: z.array(
    z.object({
      sentence: z.string().describe("A German sentence with exactly one gap written as ___ (three underscores), not at the very start."),
      hint: z.string().describe("What to put in the gap, e.g. the base form in brackets: '(gehen, Partizip II)' or '(der/die/das)'."),
      answer: z.string().describe("The exact text that fills the gap."),
      alternatives: z.array(z.string()).describe("Other answers that are equally correct. Usually empty."),
      explanation: z.string().describe("One sentence saying why this answer is right."),
    }),
  ),
});

export interface GeneratedDrill {
  title: string;
  rule: string;
  items: DrillItem[];
}

export async function generateDrill(
  category: string,
  examples: { original: string; correction: string }[],
): Promise<GeneratedDrill> {
  const profile = await learnerProfile();
  const system = [
    "You are a German teacher writing short gap-fill exercises that target one type of mistake.",
    ...learnerLines(profile),
    `Write exactly ${DRILL_SIZE} items. Use everyday vocabulary at the learner's level, with some sentences about work, training and electrical tools.`,
    "Each sentence has exactly one gap, written as ___. With the hint, only one answer may be correct; list any other fully correct answer in alternatives.",
    "The answer is only the text for the gap, without the rest of the sentence and without final punctuation.",
    "For two-part verb forms (Perfekt, Futur, Passiv, modal or separable verbs) either gap only one part and write the other part in the sentence, or use a subordinate clause where both parts stand together at the end. The hint must say which part is missing.",
    "Never put the gap at the very start of the sentence.",
    "For word order, put the words in mixed order in the hint and make the gap the part of the sentence to be ordered.",
    "Go from easier to harder. Do not repeat the same sentence pattern more than twice.",
    "The title is in German. The rule and the explanations follow the language rule above.",
  ].join("\n");

  const lines = [`Mistake type to practise: ${category}`];
  if (examples.length > 0) {
    lines.push("", "Mistakes I really made recently (wrong → right). Build some items around the same patterns:");
    for (const e of examples) lines.push(`- ${e.original} → ${e.correction}`);
  }

  const drill = await generateStructured({ schema: DrillSchema, name: "german_drill", system, user: lines.join("\n") });
  // Exactly one gap: the page shows one input per sentence, so a second gap could never be graded.
  const items = drill.items
    .map((i) => ({ ...i, sentence: i.sentence.replace(/_{3,}/g, "___") }))
    .filter((i) => i.sentence.split("___").length === 2 && i.answer.trim())
    .slice(0, DRILL_SIZE);
  if (items.length < 3) throw new AiError("The model returned too few usable exercises. Try again.");
  return { title: drill.title, rule: drill.rule, items };
}

// =====================================================================
// Vocabulary cards
// =====================================================================

/** topic: a topic or lesson title. words: the learner's own word list. texts: the learner's corrected writing. */
export const CARD_SOURCES = ["topic", "words", "texts"] as const;
export type CardSource = (typeof CARD_SOURCES)[number];

export const CARD_FOCUS = ["all", "nouns", "verbs", "adjectives", "phrases"] as const;
export type CardFocus = (typeof CARD_FOCUS)[number];

export const MAX_GENERATED_CARDS = 25;

const CardsSchema = z.object({
  cards: z.array(
    z.object({
      german: z.string().describe("Nouns with der/die/das and a capital letter. Verbs in the infinitive. Phrases as they are said."),
      plural: z.string().describe("For nouns: the plural with its article, e.g. 'die Steckdosen'. Otherwise an empty string."),
      english: z.string().describe("The most common English meaning, short, lower case. Verbs start with 'to'."),
      alternatives: z.array(z.string()).describe("Other English meanings or synonyms that are also correct. 0 to 4 entries."),
      arabic: z.string().describe("The meaning in Modern Standard Arabic (فصحى), short."),
      example: z.string().describe("One short German sentence at the learner's level that uses the word."),
    }),
  ),
});

const FOCUS_LINES: Record<CardFocus, string> = {
  all: "Mix nouns, verbs, adjectives and a few fixed phrases.",
  nouns: "Choose nouns only.",
  verbs: "Choose verbs only.",
  adjectives: "Choose adjectives and adverbs only.",
  phrases: "Choose fixed phrases and short everyday expressions only.",
};

export async function generateCards(opts: {
  source: CardSource;
  /** The topic, the word list, or the corrected texts, depending on the source. */
  input: string;
  count: number;
  focus: CardFocus;
  /** German entries the learner already has. */
  existing: string[];
}): Promise<WordData[]> {
  const profile = await learnerProfile();
  const count = Math.max(1, Math.min(MAX_GENERATED_CARDS, Math.round(opts.count)));
  const task: Record<CardSource, string[]> = {
    topic: [
      `The learner names a topic or a course lesson. Choose the ${count} most useful German words for it at level ${profile.level}.`,
      "If it names a lesson of a course (for example DW Nicos Weg) that you don't know word for word, choose the core vocabulary such a lesson normally teaches.",
      FOCUS_LINES[opts.focus],
    ],
    words: [
      "The learner gives a list of words, one per line. Make exactly one card for each line and add no other words.",
      "A line may be written in German, English, French or Arabic, and may contain spelling mistakes. The card's German entry is the correct German word.",
    ],
    texts: [
      `The learner gives texts they wrote, already corrected. Pick the ${count} most useful words or phrases from them to learn at level ${profile.level}.`,
      FOCUS_LINES[opts.focus],
    ],
  };
  const system = [
    "You create German vocabulary flashcards. Each card is tested in two directions: German to English, and English plus Arabic to German.",
    `The learner is a 21-year-old Moroccan around level ${profile.level}, preparing for the Goethe exams and an Ausbildung as an electrician in Germany.`,
    ...task[opts.source],
    "Every noun has its article and its plural. Reflexive verbs start with 'sich'.",
    "English: one short main meaning the learner would type; put other correct meanings in alternatives.",
    "Arabic: Modern Standard Arabic only, no dialect, no transliteration.",
    "No duplicates, and nothing from the list of words the learner already has.",
  ].join("\n");

  const user = [
    opts.source === "topic" ? `Topic or lesson: ${opts.input}` : opts.source === "words" ? `My words:\n${opts.input}` : `My corrected texts:\n${opts.input}`,
    "",
    opts.existing.length > 0 ? `Words I already have:\n${opts.existing.slice(0, 400).join(", ")}` : "I have no words yet.",
  ].join("\n");

  const result = await generateStructured({ schema: CardsSchema, name: "vocabulary_cards", system, user });
  const cards = result.cards.filter((c) => c.german.trim() && c.english.trim()).slice(0, MAX_GENERATED_CARDS + 5);
  if (cards.length === 0) throw new AiError("The model returned no usable cards. Try again.");
  return cards;
}

// =====================================================================
// Weekly review
// =====================================================================

export const REVIEW_TASK_CATEGORIES = ["german", "electrical", "applications", "visa"] as const;

const ReviewSchema = z.object({
  summary: z.string().describe("Two or three honest sentences about the week."),
  went_well: z.array(z.string()).describe("Up to 3 short points backed by the numbers."),
  to_improve: z.array(z.string()).describe("Up to 3 short points backed by the numbers."),
  actions: z.array(
    z.object({
      title: z.string().describe("A concrete task for next week, starting with a verb, with a number or duration."),
      category: z.enum(REVIEW_TASK_CATEGORIES),
      reason: z.string().describe("One sentence linking the task to this week's numbers."),
    }),
  ),
});

export interface GeneratedReview {
  summary: string;
  wentWell: string[];
  improve: string[];
  actions: ReviewAction[];
}

export async function generateWeeklyReview(stats: WeekStats, currentPhase: string): Promise<GeneratedReview> {
  const profile = await learnerProfile();
  const system = [
    "You are a direct, supportive study coach reviewing one week of a German learner's data.",
    ...learnerLines(profile),
    "The plan: about 4.5–5 h of German Monday to Saturday (speaking partner Tue/Thu/Sat; from March a full mock exam on Saturdays) and a light Sunday (45 min of easy input + vocabulary reviews), about 28–30 h a week; finish the DW course Nicos Weg (A1 to B1) by about 20 March 2027; B1 exam first, then B2; then apply for an Ausbildung.",
    "Base every statement on the numbers given. Do not invent facts. If the week has almost no data, say so and give starter actions.",
    "Be honest about shortfalls without being harsh. No generic motivation phrases.",
    "Give exactly 3 actions for next week. Each must be specific and checkable, e.g. 'Do 3 Nicos Weg lessons a day until Friday' or 'Do one case drill (Akkusativ/Dativ) on Monday, Wednesday and Friday'.",
    "Prioritise: (1) study time and Nicos Weg pace, (2) the most frequent mistake type, (3) overdue tasks or the next checkpoint.",
    "Minutes are minutes of study. Mistake types are German grammar terms; keep them in German.",
  ].join("\n");

  const user = [`Current phase of the plan: ${currentPhase}`, "", "This week's data (JSON):", JSON.stringify(stats, null, 1)].join("\n");

  const r = await generateStructured({ schema: ReviewSchema, name: "weekly_review", system, user });
  return {
    summary: r.summary,
    wentWell: r.went_well.slice(0, 3),
    improve: r.to_improve.slice(0, 3),
    actions: r.actions.slice(0, 3).map((a) => ({ ...a, added: false })),
  };
}

// =====================================================================
// Vocabulary trainer: why an answer was wrong
// =====================================================================

export const FEEDBACK_KINDS = ["synonym", "close", "form", "different"] as const;
export type FeedbackKind = (typeof FEEDBACK_KINDS)[number];

const FeedbackSchema = z.object({
  kind: z
    .enum(FEEDBACK_KINDS)
    .describe(
      "synonym: the learner's answer is just as correct for this card. close: related meaning but a different nuance or use. form: the right word in a wrong form (article, plural, ending, spelling, umlaut). different: a different meaning.",
    ),
  explanation: z
    .string()
    .describe("2-3 short sentences: what the learner's answer means, how it differs from the expected answer, and when to use each."),
  example: z.string().describe("One short German example sentence that uses the expected answer, with its translation in brackets."),
});

export interface AnswerFeedback {
  kind: FeedbackKind;
  explanation: string;
  example: string;
}

/** Explains the difference between the expected answer of a card and what the learner typed. */
export async function explainVocabAnswer(opts: {
  word: WordData;
  direction: "de_en" | "en_de";
  given: string;
}): Promise<AnswerFeedback> {
  const profile = await learnerProfile();
  const { word, direction, given } = opts;
  const toGerman = direction === "en_de";
  const system = [
    "You are a friendly German teacher. The learner is reviewing vocabulary flashcards and gave an answer that the app did not accept.",
    ...learnerLines(profile),
    "Compare the learner's answer with the expected answer. Say what the learner's answer means, how it differs, and when each is used.",
    "If the learner's answer is equally correct for this card, say so clearly (kind = synonym).",
    "If it is the right word in a wrong form, name exactly what is wrong (article, plural, ending, spelling, umlaut, capital letter).",
    "Be short and encouraging, at most 3 short sentences. Do not repeat the whole card. Use the explanation language for the explanation; German words stay in German.",
  ].join("\n");
  const user = [
    `Card direction: ${toGerman ? "English (+ Arabic) shown, the learner types German" : "German shown, the learner types English"}.`,
    `German: ${word.german}${word.plural ? ` (plural: ${word.plural})` : ""}`,
    `English: ${word.english}${word.alternatives.length ? ` (also accepted: ${word.alternatives.join(", ")})` : ""}`,
    word.arabic ? `Arabic: ${word.arabic}` : "",
    word.example ? `Example on the card: ${word.example}` : "",
    `Expected answer: ${toGerman ? word.german : word.english}`,
    `The learner answered: ${given}`,
  ]
    .filter(Boolean)
    .join("\n");
  return generateStructured({ schema: FeedbackSchema, name: "vocab_feedback", system, user });
}

// =====================================================================
// Grammar tests: why an answer was wrong
// =====================================================================

const GrammarFeedbackSchema = z.object({
  also_correct: z
    .boolean()
    .describe("True only if the learner's answer is fully correct, standard German for this exact question (e.g. another valid word order)."),
  explanation: z
    .string()
    .describe("2-3 short sentences: why the learner's answer does not fit here, and in which situation that form WOULD be right."),
  tip: z.string().describe("One short memory tip for this rule, e.g. a question to ask yourself. Empty if nothing useful."),
});

export interface GrammarFeedback {
  also_correct: boolean;
  explanation: string;
  tip: string;
}

/** Explains why the learner's answer to a grammar question is wrong (or confirms it is also correct). */
export async function explainGrammarAnswer(opts: {
  rule: string;
  ruleSummary: string[];
  question: string;
  expected: string[];
  given: string;
  why: string;
}): Promise<GrammarFeedback> {
  const profile = await learnerProfile();
  const system = [
    "You are a patient German grammar teacher. The learner answered a question of a short grammar test, and the app marked it wrong.",
    ...learnerLines(profile),
    "Explain why the learner's answer does not fit in this sentence, and in which situation that form would be right (so the learner understands the difference, not just the answer).",
    "If the learner's answer is in fact fully correct standard German for this question, set also_correct to true and say so; do not invent rules.",
    "Be short and encouraging: at most 3 short sentences, plus one memory tip. Use the explanation language; German words stay in German.",
  ].join("\n");
  const user = [
    `Rule: ${opts.rule}`,
    `The rule in short: ${opts.ruleSummary.join(" ")}`,
    `Question: ${opts.question}`,
    `Accepted answer(s): ${opts.expected.join(" | ")}`,
    `Short reason shown to the learner: ${opts.why}`,
    `The learner answered: ${opts.given}`,
  ].join("\n");
  return generateStructured({ schema: GrammarFeedbackSchema, name: "grammar_feedback", system, user });
}

// =====================================================================
// Mistake drills: why the learner's answers were wrong (all in one request)
// =====================================================================

const DrillFeedbackSchema = z.object({
  items: z.array(
    z.object({
      index: z.number().describe("The index of the item, as given."),
      also_correct: z.boolean().describe("True only if the learner's answer is fully correct, standard German for this gap."),
      explanation: z
        .string()
        .describe("2-3 short sentences: why the learner's answer does not fit here, and in which situation that form WOULD be right."),
      tip: z.string().describe("One short memory tip. Empty if nothing useful."),
    }),
  ),
});

export async function explainDrillAnswers(opts: {
  title: string;
  rule: string;
  items: { index: number; sentence: string; hint: string; answer: string; alternatives: string[]; explanation: string; given: string }[];
}): Promise<Record<string, { also_correct: boolean; explanation: string; tip: string }>> {
  const profile = await learnerProfile();
  const system = [
    "You are a patient German grammar teacher. The learner finished a gap-fill exercise; these answers were marked wrong.",
    ...learnerLines(profile),
    "For each item, explain why the learner's answer does not fit in this sentence, and in which situation that form would be right.",
    "If an answer is in fact fully correct standard German for that gap, set also_correct to true and say so; do not invent rules.",
    "Be short and encouraging: at most 3 short sentences per item, plus one memory tip. Use the explanation language; German words stay in German.",
    "Return exactly one entry per item, with the same index.",
  ].join("\n");
  const user = [
    `Exercise: ${opts.title}`,
    `Rule: ${opts.rule}`,
    "",
    ...opts.items.map((it) =>
      [
        `Item ${it.index}: ${it.sentence}${it.hint ? ` ${it.hint}` : ""}`,
        `  expected: ${[it.answer, ...it.alternatives].join(" | ")}`,
        `  reason shown: ${it.explanation}`,
        `  learner answered: ${it.given}`,
      ].join("\n"),
    ),
  ].join("\n");
  const out = await generateStructured({ schema: DrillFeedbackSchema, name: "drill_feedback", system, user });
  const valid = new Set(opts.items.map((it) => it.index));
  return Object.fromEntries(
    out.items
      .filter((x) => valid.has(x.index))
      .map((x) => [String(x.index), { also_correct: x.also_correct, explanation: x.explanation, tip: x.tip }]),
  );
}
