import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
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

type Provider = "openrouter" | "anthropic";

export const DEFAULT_OPENROUTER_MODEL = "anthropic/claude-opus-5.5";

/** The OpenRouter key saved in the app's settings wins over the OPENROUTER_API_KEY environment variable. */
export function openRouterKey(): { key: string; source: "app" | "env" } | null {
  const saved = getSecret("openrouter_api_key");
  if (saved) return { key: saved, source: "app" };
  if (process.env.OPENROUTER_API_KEY) return { key: process.env.OPENROUTER_API_KEY, source: "env" };
  return null;
}

/** The model chosen in the app's settings wins over OPENROUTER_MODEL. */
export function openRouterModel(): string {
  return getSettings().ai_model || process.env.OPENROUTER_MODEL || DEFAULT_OPENROUTER_MODEL;
}

/** OpenRouter is used when it has a key; otherwise the Anthropic API is used directly. */
export function provider(): Provider | null {
  if (openRouterKey()) return "openrouter";
  if (process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN) return "anthropic";
  return null;
}

export function hasApiKey(): boolean {
  return provider() !== null;
}

export interface AiStatus {
  provider: Provider | null;
  model: string;
  /** Masked key, e.g. "sk-or-…ab12". The full key never leaves the server. */
  keyHint: string | null;
  keySource: "app" | "env" | null;
}

export function aiStatus(): AiStatus {
  const p = provider();
  const k = openRouterKey();
  return {
    provider: p,
    model: p === "anthropic" ? "claude-opus-5-5" : openRouterModel(),
    keyHint: k ? (k.key.length > 16 ? `${k.key.slice(0, 6)}…${k.key.slice(-4)}` : "••••") : null,
    keySource: k?.source ?? null,
  };
}

// ---------- one structured request, on whichever provider is configured ----------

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
  const p = provider();
  if (p === "openrouter") return viaOpenRouter(req);
  if (p === "anthropic") return viaAnthropic(req);
  throw new AiError("No API key set. Add your OpenRouter key in the settings.");
}

// OpenRouter: OpenAI-compatible chat completions API with a JSON-schema response format.
async function viaOpenRouter<S extends z.ZodType>(req: StructuredRequest<S>): Promise<z.infer<S>> {
  const { $schema: _ignored, ...schema } = z.toJSONSchema(req.schema) as Record<string, unknown>;

  let res: Response;
  try {
    // OPENROUTER_BASE_URL lets you point the app at another OpenAI-compatible server (or a test double).
    const baseUrl = process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1";
    res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${openRouterKey()?.key ?? ""}`,
        "Content-Type": "application/json",
        "X-Title": "Deutsch Journey",
      },
      body: JSON.stringify({
        model: openRouterModel(),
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
      signal: AbortSignal.timeout(180_000),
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

// Anthropic API, through the official SDK.
let client: Anthropic | null = null;
function getClient(): Anthropic {
  client ??= new Anthropic();
  return client;
}

async function viaAnthropic<S extends z.ZodType>(req: StructuredRequest<S>): Promise<z.infer<S>> {
  try {
    const response = await getClient().beta.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium", format: betaZodOutputFormat(req.schema) },
      system: req.system,
      messages: [{ role: "user", content: req.user }],
    });

    if (response.stop_reason === "refusal") throw new AiError("Claude declined this request. Try again.");
    if (response.stop_reason === "max_tokens") {
      throw new AiError("The answer was too long and got cut off. Try again with a shorter text.");
    }
    if (!response.parsed_output) throw new AiError("Could not read the answer. Please try again.");
    return response.parsed_output as z.infer<S>;
  } catch (error) {
    if (error instanceof AiError) throw error;
    if (error instanceof Anthropic.AuthenticationError) {
      throw new AiError("Invalid API key. Check ANTHROPIC_API_KEY in your .env file.");
    }
    if (error instanceof Anthropic.RateLimitError) {
      throw new AiError("Rate limited by the API. Wait a minute and try again.");
    }
    if (error instanceof Anthropic.APIError) {
      throw new AiError(`API error ${error.status ?? ""}: ${error.message}`);
    }
    throw error;
  }
}

// ---------- shared prompt pieces ----------

export interface LearnerProfile {
  level: string;
  explanationLanguage: string;
}

export function learnerProfile(): LearnerProfile {
  const s = getSettings();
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

export async function correctGerman(opts: { text: string; topic?: string } & LearnerProfile): Promise<Correction> {
  const system = [
    "You are a patient German teacher correcting short daily writing exercises.",
    ...learnerLines(opts),
    "new_words always give the meaning in English and in Modern Standard Arabic, whatever the explanation language.",
    "List every real error once, in the order it appears. Do not flag stylistic choices that are correct.",
    "If the text has no errors, return an empty errors list and say so in the summary.",
    "Keep better_version at most one level above the learner's level.",
  ].join("\n");
  const user = opts.topic ? `Topic: ${opts.topic}\n\nMy text:\n${opts.text}` : `My text:\n${opts.text}`;
  return generateStructured({ schema: CorrectionSchema, name: "german_correction", system, user });
}
