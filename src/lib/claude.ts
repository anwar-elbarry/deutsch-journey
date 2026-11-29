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

export function hasApiKey(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
}

let client: Anthropic | null = null;
function getClient(): Anthropic {
  client ??= new Anthropic();
  return client;
}

export async function correctGerman(opts: {
  text: string;
  topic?: string;
  level: string;
  explanationLanguage: string;
}): Promise<Correction> {
  const system = [
    "You are a patient German teacher correcting short daily writing exercises.",
    `The learner is a 21-year-old Moroccan (speaks Arabic, French and English) currently around level ${opts.level}, preparing for the Goethe B1 and B2 exams and an Ausbildung in Germany.`,
    `Write all explanations, the summary and word meanings in ${opts.explanationLanguage}. Keep German examples in German.`,
    "List every real error once, in the order it appears. Do not flag stylistic choices that are correct.",
    "If the text has no errors, return an empty errors list and say so in the summary.",
    "Keep better_version at most one level above the learner's level.",
  ].join("\n");

  const userText = opts.topic ? `Topic: ${opts.topic}\n\nMy text:\n${opts.text}` : `My text:\n${opts.text}`;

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
