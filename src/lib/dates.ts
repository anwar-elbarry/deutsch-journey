// All dates are stored as YYYY-MM-DD in the app's time zone (default Africa/Casablanca).

export const TIME_ZONE = process.env.APP_TIME_ZONE || "Africa/Casablanca";

export function today(): string {
  return localDate(new Date());
}

function localDate(at: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(at);
}

/** "2026-12-01 23:30:00" stored in UTC → the day in the app's time zone ("2026-12-02" in Casablanca). */
export function dayOf(utcTimestamp: string): string {
  const at = new Date(utcTimestamp.replace(" ", "T") + "Z");
  return Number.isNaN(at.getTime()) ? utcTimestamp.slice(0, 10) : localDate(at);
}

function toUTC(d: string): number {
  const [y, m, day] = d.split("-").map(Number);
  return Date.UTC(y, m - 1, day);
}

export function addDays(d: string, n: number): string {
  return new Date(toUTC(d) + n * 86400000).toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((toUTC(to) - toUTC(from)) / 86400000);
}

const LOCALES = { de: "de-DE", en: "en-GB" } as const;

export function formatDate(d: string, lang: "de" | "en" = "de"): string {
  return new Date(toUTC(d)).toLocaleDateString(LOCALES[lang], {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function weekday(d: string, lang: "de" | "en" = "de"): string {
  return new Date(toUTC(d)).toLocaleDateString(LOCALES[lang], { weekday: "short", timeZone: "UTC" });
}

export function formatMinutes(min: number): string {
  const m = Math.round(min);
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (h === 0) return `${r} min`;
  return r === 0 ? `${h} h` : `${h} h ${r} min`;
}
