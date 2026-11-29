import "server-only";
import { z } from "zod";
import { AiError, generateStructured, learnerLines, learnerProfile } from "./ai";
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
      sentence: z.string().describe("A German sentence with exactly one gap written as ___ (three underscores)."),
      hint: z.string().describe("What to put in the gap, e.g. the base form in brackets: '(gehen, Perfekt)' or '(der/die/das)'."),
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
  const profile = learnerProfile();
  const system = [
    "You are a German teacher writing short gap-fill exercises that target one type of mistake.",
    ...learnerLines(profile),
    `Write exactly ${DRILL_SIZE} items. Use everyday vocabulary at the learner's level, with some sentences about work, training and electrical tools.`,
    "Each sentence has exactly one gap, written as ___. With the hint, only one answer may be correct; list any other fully correct answer in alternatives.",
    "The answer is only the text for the gap, without the rest of the sentence and without final punctuation.",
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
  const items = drill.items.filter((i) => i.sentence.includes("___") && i.answer.trim()).slice(0, DRILL_SIZE);
  if (items.length < 3) throw new AiError("The model returned too few usable exercises. Try again.");
  return { title: drill.title, rule: drill.rule, items };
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
  const profile = learnerProfile();
  const system = [
    "You are a direct, supportive study coach reviewing one week of a German learner's data.",
    ...learnerLines(profile),
    "The plan: about 5 hours of German on weekdays, Saturday for review, Sunday for rest; finish the DW course Nicos Weg (A1 to B1) on time; B1 exam first, then B2; then apply for an Ausbildung.",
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
