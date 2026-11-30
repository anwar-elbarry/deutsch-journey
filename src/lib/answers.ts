// Checks a typed flashcard answer. Pure functions, used in the browser for instant feedback.

export const DIRECTIONS = ["de_en", "en_de"] as const;
/** de_en: German shown, type the English meaning. en_de: English + Arabic shown, type the German word. */
export type Direction = (typeof DIRECTIONS)[number];

export interface WordData {
  /** German word. Nouns include their article: "die Steckdose". */
  german: string;
  /** Main English meaning. */
  english: string;
  /** Other English meanings that count as correct. */
  alternatives: string[];
  /** Modern Standard Arabic meaning. May be empty. */
  arabic: string;
  /** Plural form for nouns, e.g. "die Steckdosen". May be empty. */
  plural: string;
  /** Short example sentence in German. May be empty. */
  example: string;
}

export type Reason = "typo" | "capital" | "umlaut" | "article" | "noArticle";

export interface Verdict {
  /** correct: full marks. almost: small slip. wrong: comes back in this session. */
  result: "correct" | "almost" | "wrong";
  reason?: Reason;
}

const ARTICLES = ["der", "die", "das"];

/** Removes brackets, punctuation and extra spaces. */
function clean(s: string): string {
  return s
    .normalize("NFC")
    .replace(/\([^)]*\)/g, " ")
    .replace(/[.,!?;:"„“”‚‘’'…]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** "a/b, c; d" → ["a", "b", "c", "d"] */
function options(s: string): string[] {
  return s
    .split(/[/;,]/)
    .map((x) => x.trim())
    .filter(Boolean);
}

/** Lower case, with umlauts and ß written out, so "Tuer" and "Tür" compare equal. */
function fold(s: string): string {
  return s.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
}

function distance(a: string, b: string): number {
  if (a === b) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = row;
  }
  return prev[b.length];
}

/** How many wrong letters still count as a typo for a word of this length. */
function tolerance(word: string): number {
  return word.length >= 9 ? 2 : word.length >= 5 ? 1 : 0;
}

function isTypo(given: string, target: string): boolean {
  const tol = tolerance(target);
  return tol > 0 && distance(given, target) <= tol;
}

// ---------- German shown, English typed ----------
function normalizeEnglish(s: string): string {
  return clean(s)
    .toLowerCase()
    .replace(/^(to|the|a|an) /, "");
}

function checkEnglish(word: WordData, input: string): Verdict {
  const given = normalizeEnglish(input);
  if (!given) return { result: "wrong" };
  const accepted = [word.english, ...word.alternatives].flatMap(options).map(normalizeEnglish).filter(Boolean);
  if (accepted.includes(given)) return { result: "correct" };
  if (accepted.some((a) => isTypo(given, a))) return { result: "almost", reason: "typo" };
  return { result: "wrong" };
}

// ---------- English + Arabic shown, German typed ----------
function splitArticle(s: string): { article: string | null; rest: string } {
  const [first, ...rest] = s.split(" ");
  if (rest.length > 0 && ARTICLES.includes(first.toLowerCase())) return { article: first.toLowerCase(), rest: rest.join(" ") };
  return { article: null, rest: s };
}

function checkGermanOption(target: string, given: string): Verdict {
  if (given === target) return { result: "correct" };
  const t = splitArticle(target);
  const g = splitArticle(given);
  const wordClose = fold(g.rest) === fold(t.rest) || isTypo(fold(g.rest), fold(t.rest));

  // For nouns the article is part of the answer: it is the only way to learn the gender.
  if (t.article && wordClose) {
    if (!g.article) return { result: "wrong", reason: "noArticle" };
    if (g.article !== t.article) return { result: "wrong", reason: "article" };
  }
  if (given.toLowerCase() === target.toLowerCase()) return { result: "almost", reason: "capital" };
  if (fold(given) === fold(target)) return { result: "almost", reason: "umlaut" };
  if (isTypo(fold(given), fold(target))) return { result: "almost", reason: "typo" };
  return { result: "wrong" };
}

function checkGerman(word: WordData, input: string): Verdict {
  const given = clean(input);
  if (!given) return { result: "wrong" };
  const rank = { correct: 0, almost: 1, wrong: 2 };
  let best: Verdict = { result: "wrong" };
  for (const target of options(word.german).map(clean)) {
    const v = checkGermanOption(target, given);
    // Prefer the better result; among wrong answers keep the one that explains why.
    if (rank[v.result] < rank[best.result] || (v.result === best.result && v.reason && !best.reason)) best = v;
  }
  return best;
}

export function checkAnswer(direction: Direction, word: WordData, input: string): Verdict {
  return direction === "de_en" ? checkEnglish(word, input) : checkGerman(word, input);
}
