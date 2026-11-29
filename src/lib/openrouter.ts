import "server-only";

export interface ModelOption {
  id: string;
  name: string;
  /** Price per million tokens, e.g. "$4 / $20" (input / output), or "free". */
  price: string;
}

/** Shown first in the model picker. */
export const RECOMMENDED_MODELS = [
  "anthropic/claude-opus-5.5",
  "anthropic/claude-sonnet-5.5",
  "anthropic/claude-haiku-5.5",
];

// Used when OpenRouter's model list can't be loaded.
const FALLBACK_MODELS: ModelOption[] = [
  { id: "anthropic/claude-opus-5.5", name: "Anthropic: Claude Opus 5.5", price: "$4 / $20" },
  { id: "anthropic/claude-sonnet-5.5", name: "Anthropic: Claude Sonnet 5.5", price: "$2 / $10" },
  { id: "anthropic/claude-haiku-5.5", name: "Anthropic: Claude Haiku 5.5", price: "$0.10 / $0.50" },
];

function perMillion(pricePerToken: string | undefined): number {
  const n = Number(pricePerToken);
  return Number.isFinite(n) ? n * 1_000_000 : 0;
}

function usd(n: number): string {
  if (n >= 10) return `$${Math.round(n)}`;
  return `$${n.toFixed(2).replace(/\.00$/, "")}`;
}

interface RawModel {
  id: string;
  name?: string;
  pricing?: { prompt?: string; completion?: string };
  supported_parameters?: string[];
  architecture?: { output_modalities?: string[] };
}

/**
 * Text models on OpenRouter that support structured outputs (required by the writing correction).
 * The list is public (no key needed) and cached for an hour.
 */
export async function listModels(): Promise<{ models: ModelOption[]; live: boolean }> {
  try {
    const res = await fetch("https://openrouter.ai/api/v1/models", {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = (await res.json()) as { data?: RawModel[] };
    const models = (body.data ?? [])
      .filter(
        (m) =>
          m.supported_parameters?.includes("structured_outputs") &&
          m.architecture?.output_modalities?.includes("text") &&
          !m.id.includes(":batch"),
      )
      .map((m) => {
        const input = perMillion(m.pricing?.prompt);
        const output = perMillion(m.pricing?.completion);
        return {
          id: m.id,
          name: m.name ?? m.id,
          price: input === 0 && output === 0 ? "free" : `${usd(input)} / ${usd(output)}`,
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));
    if (models.length === 0) throw new Error("empty list");
    return { models, live: true };
  } catch {
    return { models: FALLBACK_MODELS, live: false };
  }
}

export type KeyCheck =
  | { status: "valid"; label?: string; usage?: number; limitRemaining?: number | null }
  | { status: "invalid" }
  | { status: "unknown"; reason: string };

/** Asks OpenRouter whether a key is valid. This call is free and doesn't run a model. */
export async function checkKey(key: string): Promise<KeyCheck> {
  try {
    const res = await fetch("https://openrouter.ai/api/v1/key", {
      headers: { Authorization: `Bearer ${key}` },
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    if (res.status === 401 || res.status === 403) return { status: "invalid" };
    if (!res.ok) return { status: "unknown", reason: `OpenRouter answered with HTTP ${res.status}` };
    const body = (await res.json().catch(() => null)) as {
      data?: { label?: string; usage?: number; limit_remaining?: number | null };
    } | null;
    return {
      status: "valid",
      label: body?.data?.label,
      usage: typeof body?.data?.usage === "number" ? body.data.usage : undefined,
      limitRemaining: body?.data?.limit_remaining,
    };
  } catch {
    return { status: "unknown", reason: "could not reach OpenRouter" };
  }
}
