import "server-only";
import type { WritingTask } from "./content/writing-tasks";
import { z } from "zod";
import { getSecret, getSettings } from "./queries";

export const MISTAKE_CATEGORIES = [
  "Artikel / Genus",
  "Kasus",
  "Verbkonjugation",
  "Wortstellung",
  "Zeitform",
  "Präposition",
  "Rechtschreibung",
  "Groß- / Kleinschreibung",
  "Wortwahl",
  "Sonstiges",
] as const;

/** An AI problem with a message that is safe to show to the user. */
export class AiError extends Error {}
export { AiError as CorrectionError };

/** All AI features go through OpenRouter. */
type Provider = "openrouter";

export const DEFAULT_OPENROUTER_MODEL = "anthropic/claude-opus-5.5";

/** The OpenRouter key saved in the app's settings wins over the OPENROUTER_API_KEY environment variable. */
export async function openRouterKey(): Promise<{ key: string; source: "app" | "env" } | null> {
  const saved = await getSecret("openrouter_api_key");
  if (saved) return { key: saved, source: "app" };
  if (process.env.OPENROUTER_API_KEY) return { key: process.env.OPENROUTER_API_KEY, source: "env" };
  return null;
}

/** The model chosen in the app's settings wins over OPENROUTER_MODEL. */
export async function openRouterModel(): Promise<string> {
  return (await getSettings()).ai_model || process.env.OPENROUTER_MODEL || DEFAULT_OPENROUTER_MODEL;
}

/** "openrouter" once a key is set in the settings or in OPENROUTER_API_KEY, otherwise null. */
export async function provider(): Promise<Provider | null> {
  return (await openRouterKey()) ? "openrouter" : null;
}

export async function hasApiKey(): Promise<boolean> {
  return (await provider()) !== null;
}

export interface AiStatus {
  provider: Provider | null;
  model: string;
  /** Masked key, e.g. "sk-or-…ab12". The full key never leaves the server. */
  keyHint: string | null;
  keySource: "app" | "env" | null;
}

export async function aiStatus(): Promise<AiStatus> {
  const [k, model] = await Promise.all([openRouterKey(), openRouterModel()]);
  return {
    provider: k ? "openrouter" : null,
    model,
    keyHint: k ? (k.key.length > 16 ? `${k.key.slice(0, 6)}…${k.key.slice(-4)}` : "••••") : null,
    keySource: k?.source ?? null,
  };
}

// ---------- one structured request through OpenRouter ----------

interface StructuredRequest<S extends z.ZodType> {
  /** The shape of the answer. Avoid length limits in the schema; state them in the prompt instead. */
  schema: S;
  /** Short name of the answer format (letters, digits and underscores). */
  name: string;
  system: string;
  user: string;
}

/** Sends one request and returns an answer that matches `schema`. Throws AiError with a readable message. */
export async function generateStructured<S extends z.ZodType>(req: StructuredRequest<S>): Promise<z.infer<S>> {
  if ((await provider()) === "openrouter") return viaOpenRouter(req);
  throw new AiError("No API key set. Add your OpenRouter key in the settings.");
}

// OpenRouter: OpenAI-compatible chat completions API with a JSON-schema response format.
async function viaOpenRouter<S extends z.ZodType>(req: StructuredRequest<S>): Promise<z.infer<S>> {
  const { $schema: _ignored, ...schema } = z.toJSONSchema(req.schema) as Record<string, unknown>;

  const [key, model] = await Promise.all([openRouterKey(), openRouterModel()]);
  let res: Response;
  try {
    // OPENROUTER_BASE_URL lets you point the app at another OpenAI-compatible server (or a test double).
    const baseUrl = process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1";
    res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key?.key ?? ""}`,
        "Content-Type": "application/json",
        "X-Title": "Deutsch Journey",
      },
      body: JSON.stringify({
        model,
        max_tokens: 16000,
        messages: [
          { role: "system", content: req.system },
          { role: "user", content: req.user },
        ],
        response_format: {
          type: "json_schema",
          json_schema: { name: req.name, strict: true, schema },
        },
      }),
      // Stays under the 300 s limit of a Vercel function (see maxDuration in the app layout).
      signal: AbortSignal.timeout(280_000),
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new AiError("OpenRouter took too long to answer. Try again.");
    }
    throw new AiError("Could not reach OpenRouter. Check your internet connection.");
  }

  const body = (await res.json().catch(() => null)) as {
    error?: { message?: string };
    choices?: { finish_reason?: string; message?: { content?: string | null; refusal?: string | null } }[];
  } | null;

  if (!res.ok || body?.error) {
    const msg = body?.error?.message ?? res.statusText;
    if (res.status === 401) throw new AiError("Invalid OpenRouter key. Update it in the settings.");
    if (res.status === 402) throw new AiError("Not enough OpenRouter credits. Top up at openrouter.ai/settings/credits.");
    if (res.status === 429) throw new AiError("Rate limited by OpenRouter. Wait a minute and try again.");
    throw new AiError(`OpenRouter error ${res.status}: ${msg}`);
  }

  const choice = body?.choices?.[0];
  if (choice?.finish_reason === "length") {
    throw new AiError("The answer was too long and got cut off. Try again with a shorter text.");
  }
  if (choice?.message?.refusal || !choice?.message?.content) {
    throw new AiError("The model declined or returned nothing. Try again.");
  }

  const raw = choice.message.content.trim().replace(/^```(?:json)?\s*|\s*```$/g, "");
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    throw new AiError("The model's answer was not valid JSON. Try again, or choose another model in the settings.");
  }
  const parsed = req.schema.safeParse(json);
  if (!parsed.success) {
    throw new AiError("The model's answer did not have the expected format. Try again, or choose another model in the settings.");
  }
  return parsed.data;
}

// ---------- shared prompt pieces ----------

export interface LearnerProfile {
  level: string;
  explanationLanguage: string;
}

export async function learnerProfile(): Promise<LearnerProfile> {
  const s = await getSettings();
  return { level: s.current_level || "A1", explanationLanguage: s.explanation_language || "English" };
}

export function learnerLines(p: LearnerProfile): string[] {
  return [
    `The learner is a 21-year-old Moroccan (speaks Arabic, French and English) currently around level ${p.level}, preparing for the Goethe B1 and B2 exams and an Ausbildung as an electrician in Germany.`,
    `Write all explanations and comments in ${p.explanationLanguage}. Keep German examples in German.`,
  ];
}

// ---------- writing correction ----------

const CorrectionSchema = z.object({
  corrected_text: z.string().describe("The learner's text with every error fixed, changing as little as possible."),
  better_version: z
    .string()
    .describe("A more natural version a native speaker would write, still at the learner's level."),
  summary: z.string().describe("One or two encouraging sentences: what went well and the main thing to work on."),
  cefr_estimate: z.enum(["A1", "A2", "B1", "B2", "C1"]),
  errors: z.array(
    z.object({
      original: z.string().describe("The wrong word or phrase, copied from the learner's text."),
      correction: z.string(),
      category: z.enum(MISTAKE_CATEGORIES),
      explanation: z.string().describe("Short explanation of the rule, with a mini example."),
    }),
  ),
  new_words: z
    .array(
      z.object({
        german: z.string().describe("With article for nouns, e.g. 'die Ausbildung'. Verbs in the infinitive."),
        english: z.string().describe("Main English meaning, short."),
        arabic: z.string().describe("Meaning in Modern Standard Arabic, short."),
      }),
    )
    .describe("Up to 5 useful words or phrases from the corrected text worth learning."),
});

export type Correction = z.infer<typeof CorrectionSchema>;

export async function correctGerman(
  opts: { text: string; topic?: string; targetWords?: string[]; examTask?: WritingTask } & LearnerProfile,
): Promise<Correction> {
  const task = opts.examTask;
  const words = opts.text.trim() ? opts.text.trim().split(/\s+/).length : 0;
  const system = [
    "You are a patient German teacher correcting short daily writing exercises.",
    ...learnerLines(opts),
    "new_words always give the meaning in English and in Modern Standard Arabic, whatever the explanation language.",
    "List every real error once, in the order it appears. Do not flag stylistic choices that are correct.",
    "If the text has no errors, return an empty errors list and say so in the summary.",
    "Keep better_version at most one level above the learner's level.",
    ...(opts.targetWords?.length
      ? [
          `The learner was asked to use these vocabulary words: ${opts.targetWords.join(", ")}.`,
          "End the summary with one short sentence saying which of them were used, and whether correctly (article, form, meaning). Do not list them as errors unless they are used wrongly.",
        ]
      : []),
    ...(task
      ? [
          `This is a Goethe-Zertifikat ${task.exam} Schreiben task, Teil ${task.part}: ${task.type.en}, about ${task.words} words, register ${task.register === "Sie" ? "formal (Sie)" : "informal (du)"}. The situation and its content points are given as the topic.`,
          `Besides language errors, judge task fulfilment as Goethe examiners do: every content point covered, the right register used consistently, a fitting greeting and closing, sentences linked with connectors, and a length close to ${task.words} words (the text has ${words} words).`,
          "Start the summary with one or two sentences on task fulfilment and name every missing content point. A wrong register (du instead of Sie, or the reverse) is an error in the category Wortwahl.",
        ]
      : []),
  ].join("\n");
  const user = opts.topic ? `Topic: ${opts.topic}\n\nMy text:\n${opts.text}` : `My text:\n${opts.text}`;
  return generateStructured({ schema: CorrectionSchema, name: "german_correction", system, user });
}
