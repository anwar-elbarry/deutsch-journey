// Spots whether a vocabulary entry appears in a text. A rough check for live feedback while typing:
// it handles articles, "sich", plural and verb endings, but not irregular forms (gehen → ging).
// The AI correction gives the real verdict.

const SKIP = new Set(["der", "die", "das", "den", "dem", "des", "ein", "eine", "sich", "etw", "jdn", "jdm", "zu"]);

function tokens(text: string): string[] {
  return text.toLowerCase().normalize("NFC").split(/[^\p{L}]+/u).filter(Boolean);
}

/** The stem of the entry's main word, e.g. "die Steckdose" → "steckdos", "arbeiten" → "arbeit". */
function stem(entry: string): string | null {
  const words = tokens(entry.replace(/\(.*?\)/g, " ")).filter((w) => !SKIP.has(w));
  if (!words.length) return null;
  const main = words.reduce((a, b) => (b.length > a.length ? b : a));
  const cut = main.replace(/(en|em|er|es|e|n)$/, "");
  return cut.length >= 3 ? cut : main;
}

export function usesWord(text: string, entry: string): boolean {
  const s = stem(entry);
  if (!s) return false;
  return tokens(text).some((t) => t.startsWith(s) || (s.length >= 5 && t.includes(s)));
}
