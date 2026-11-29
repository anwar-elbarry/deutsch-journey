import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";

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
    .array(z.object({ german: z.string().describe("With article for nouns, e.g. 'die Ausbildung'."), meaning: z.string() }))
    .describe("Up to 5 useful words or phrases from the corrected text worth adding to Anki."),
});

export type Correction = z.infer<typeof CorrectionSchema>;

export class CorrectionError extends Error {}

type Provider = "openrouter" | "anthropic";

/** OpenRouter wins when its key is set; otherwise the Anthropic API is used directly. */
export function provider(): Provider | null {
  if (process.env.OPENROUTER_API_KEY) return "openrouter";
  if (process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN) return "anthropic";
  return null;
}

export function hasApiKey(): boolean {
  return provider() !== null;
}

export function providerLabel(): string {
  const p = provider();
  if (p === "openrouter") return `OpenRouter · ${openRouterModel()}`;
  if (p === "anthropic") return "Anthropic API · claude-opus-5-5";
  return "none";
}

function openRouterModel(): string {
  return process.env.OPENROUTER_MODEL || "anthropic/claude-opus-5.5";
}

let client: Anthropic | null = null;
function getClient(): Anthropic {
  client ??= new Anthropic();
  return client;
}

interface CorrectOptions {
  text: string;
  topic?: string;
  level: string;
  explanationLanguage: string;
}

function buildPrompt(opts: CorrectOptions): { system: string; userText: string } {
  const system = [
    "You are a patient German teacher correcting short daily writing exercises.",
    `The learner is a 21-year-old Moroccan (speaks Arabic, French and English) currently around level ${opts.level}, preparing for the Goethe B1 and B2 exams and an Ausbildung in Germany.`,
    `Write all explanations, the summary and word meanings in ${opts.explanationLanguage}. Keep German examples in German.`,
    "List every real error once, in the order it appears. Do not flag stylistic choices that are correct.",
    "If the text has no errors, return an empty errors list and say so in the summary.",
    "Keep better_version at most one level above the learner's level.",
  ].join("\n");

  const userText = opts.topic ? `Topic: ${opts.topic}\n\nMy text:\n${opts.text}` : `My text:\n${opts.text}`;
  return { system, userText };
}

export async function correctGerman(opts: CorrectOptions): Promise<Correction> {
  const p = provider();
  if (p === "openrouter") return correctWithOpenRouter(opts);
  if (p === "anthropic") return correctWithAnthropic(opts);
  throw new CorrectionError("No API key set. Add OPENROUTER_API_KEY (or ANTHROPIC_API_KEY) to your .env file.");
}

// ---------- OpenRouter (OpenAI-compatible chat completions API) ----------
async function correctWithOpenRouter(opts: CorrectOptions): Promise<Correction> {
  const { system, userText } = buildPrompt(opts);
  const { $schema: _ignored, ...schema } = z.toJSONSchema(CorrectionSchema) as Record<string, unknown>;

  let res: Response;
  try {
    res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "X-Title": "Deutsch Journey",
      },
      body: JSON.stringify({
        model: openRouterModel(),
        max_tokens: 16000,
        messages: [
          { role: "system", content: system },
          { role: "user", content: userText },
        ],
        response_format: {
          type: "json_schema",
          json_schema: { name: "german_correction", strict: true, schema },
        },
      }),
      signal: AbortSignal.timeout(180_000),
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new CorrectionError("OpenRouter took too long to answer. Try again.");
    }
    throw new CorrectionError("Could not reach OpenRouter. Check your internet connection.");
  }

  const body = (await res.json().catch(() => null)) as {
    error?: { message?: string };
    choices?: { finish_reason?: string; message?: { content?: string | null; refusal?: string | null } }[];
  } | null;

  if (!res.ok || body?.error) {
    const msg = body?.error?.message ?? res.statusText;
    if (res.status === 401) throw new CorrectionError("Invalid OpenRouter key. Check OPENROUTER_API_KEY in your .env file.");
    if (res.status === 402) throw new CorrectionError("Not enough OpenRouter credits. Top up at openrouter.ai/settings/credits.");
    if (res.status === 429) throw new CorrectionError("Rate limited by OpenRouter. Wait a minute and try again.");
    throw new CorrectionError(`OpenRouter error ${res.status}: ${msg}`);
  }

  const choice = body?.choices?.[0];
  if (choice?.finish_reason === "length") {
    throw new CorrectionError("The text is too long to correct in one go. Try a shorter text.");
  }
  if (choice?.message?.refusal || !choice?.message?.content) {
    throw new CorrectionError("The model declined or returned nothing. Try rephrasing the text.");
  }

  const raw = choice.message.content.trim().replace(/^```(?:json)?\s*|\s*```$/g, "");
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    throw new CorrectionError("The model's answer was not valid JSON. Try again, or choose another OPENROUTER_MODEL.");
  }
  const parsed = CorrectionSchema.safeParse(json);
  if (!parsed.success) {
    throw new CorrectionError("The model's answer did not have the expected format. Try again, or choose another OPENROUTER_MODEL.");
  }
  return parsed.data;
}

// ---------- Anthropic API (official SDK) ----------
async function correctWithAnthropic(opts: CorrectOptions): Promise<Correction> {
  const { system, userText } = buildPrompt(opts);
  try {
    const response = await getClient().beta.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium", format: betaZodOutputFormat(CorrectionSchema) },
      system,
      messages: [{ role: "user", content: userText }],
    });

    if (response.stop_reason === "refusal") {
      throw new CorrectionError("Claude declined to correct this text. Try rephrasing it.");
    }
    if (response.stop_reason === "max_tokens") {
      throw new CorrectionError("The text is too long to correct in one go. Try a shorter text.");
    }
    if (!response.parsed_output) {
      throw new CorrectionError("Could not read the correction. Please try again.");
    }
    return response.parsed_output;
  } catch (error) {
    if (error instanceof CorrectionError) throw error;
    if (error instanceof Anthropic.AuthenticationError) {
      throw new CorrectionError("Invalid API key. Check ANTHROPIC_API_KEY in your .env file.");
    }
    if (error instanceof Anthropic.RateLimitError) {
      throw new CorrectionError("Rate limited by the API. Wait a minute and try again.");
    }
    if (error instanceof Anthropic.APIError) {
      throw new CorrectionError(`API error ${error.status ?? ""}: ${error.message}`);
    }
    throw error;
  }
}
