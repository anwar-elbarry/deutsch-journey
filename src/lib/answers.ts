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

/** "sb", "sth", "etw" … at the end of a meaning are placeholders, not part of the answer. */
const PLACEHOLDER = /\s+(sb|sth|someone|something|smb|smth|etw|jdn|jdm|jemanden|jemandem|etwas)$/i;

/** "der/die Angestellte" → ["der Angestellte", "die Angestellte"] (a slash inside a phrase). */
function expandSlash(p: string): string[] {
  const m = /(\S+)\/(\S+)/.exec(p);
  if (!m) return [p];
  return [m[1], m[2]].flatMap((w) => expandSlash(p.slice(0, m.index) + w + p.slice(m.index + m[0].length)));
}

/**
 * All accepted forms of a stored answer. The whole text always counts; ";" and " / " separate
 * alternatives; a slash inside a phrase gives both variants. Commas separate English meanings, but
 * in German they are usually part of the phrase ("Ja, gerne!"), so they only separate German
 * answers when every part is a noun with its article ("der Lehrer, die Lehrerin").
 */
function options(s: string, lang: "de" | "en"): string[] {
  const base = s.replace(/\([^)]*\)/g, " ");
  const parts = base.split(/;|\s\/\s/);
  const commaParts = parts.flatMap((p) => p.split(","));
  const splitCommas =
    lang === "en" || commaParts.every((p) => ARTICLES.includes(p.trim().split(" ")[0]?.toLowerCase() ?? ""));
  const all = [base, ...parts, ...(splitCommas ? commaParts : [])];
  return [...new Set(all.flatMap(expandSlash).map((x) => x.trim().replace(PLACEHOLDER, "").trim()).filter(Boolean))];
}

/** Lower case, with umlauts and ß written out, so "Tuer" and "Tür" compare equal. */
function fold(s: string): string {
  return s.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
}

/** Lower case without the dots, so "Tur" and "Tür" compare equal. */
function strip(s: string): string {
  return s.toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss");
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

const RANK = { correct: 0, almost: 1, wrong: 2 } as const;

/** Prefer the better result; among equal results keep the one that explains why. */
function better(a: Verdict, b: Verdict): Verdict {
  if (RANK[b.result] < RANK[a.result] || (b.result === a.result && b.reason && !a.reason)) return b;
  return a;
}

// ---------- German shown, English typed ----------
function normalizeEnglish(s: string): string {
  return clean(s)
    .toLowerCase()
    .replace(/^(to|the|a|an) /, "")
    .replace(PLACEHOLDER, "")
    .trim();
}

function checkOneEnglish(accepted: string[], given: string): Verdict {
  if (!given) return { result: "wrong" };
  if (accepted.includes(given)) return { result: "correct" };
  if (accepted.some((a) => isTypo(given, a))) return { result: "almost", reason: "typo" };
  return { result: "wrong" };
}

function checkEnglish(word: WordData, input: string): Verdict {
  const accepted = [word.english, ...word.alternatives].flatMap((x) => options(x, "en")).map(normalizeEnglish).filter(Boolean);
  const whole = checkOneEnglish(accepted, normalizeEnglish(input));
  if (whole.result === "correct") return whole;
  // Several meanings typed at once ("big, large"): each one must be right.
  const parts = input.split(/[,;/]/).map(normalizeEnglish).filter(Boolean);
  if (parts.length < 2) return whole;
  const each = parts.map((p) => checkOneEnglish(accepted, p));
  if (each.some((v) => v.result === "wrong")) return whole;
  return better(whole, each.some((v) => v.result === "almost") ? { result: "almost", reason: "typo" } : { result: "correct" });
}

// ---------- English + Arabic shown, German typed ----------
/** Compares a German answer without an article (verbs, phrases, nouns written without one). */
function compareGerman(target: string, given: string, phrase: boolean): Verdict {
  if (given === target) return { result: "correct" };
  // The first letter of a phrase may be small: "bis später" for "Bis später".
  const firstLow = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
  if (phrase && firstLow(given) === firstLow(target)) return { result: "correct" };
  if (given.toLowerCase() === target.toLowerCase()) return { result: "almost", reason: "capital" };
  if (fold(given) === fold(target) || strip(given) === strip(target)) return { result: "almost", reason: "umlaut" };
  if (isTypo(fold(given), fold(target))) return { result: "almost", reason: "typo" };
  return { result: "wrong" };
}

function checkGermanOption(target: string, given: string): Verdict {
  const [first, ...restWords] = target.split(" ");
  const article = restWords.length > 0 && ARTICLES.includes(first.toLowerCase()) ? first.toLowerCase() : null;
  if (!article) return compareGerman(target, given, target.includes(" "));

  // For nouns the article is part of the answer: it is the only way to learn the gender.
  const rest = restWords.join(" ");
  const words = given.split(" ");
  let givenArticle: string | null = null;
  let givenRest = given;
  if (words.length === restWords.length + 1) {
    givenArticle = words[0].toLowerCase();
    givenRest = words.slice(1).join(" ");
  }
  const word = compareGerman(rest, givenRest, false);
  if (word.result === "wrong") return { result: "wrong" };
  if (!givenArticle) return { result: "wrong", reason: "noArticle" };
  if (givenArticle !== article) return { result: "wrong", reason: "article" };
  return word;
}

function checkGerman(word: WordData, input: string): Verdict {
  const given = clean(input);
  if (!given) return { result: "wrong" };
  let best: Verdict = { result: "wrong" };
  for (const target of options(word.german, "de").map(clean).filter(Boolean)) best = better(best, checkGermanOption(target, given));
  return best;
}

export function checkAnswer(direction: Direction, word: WordData, input: string): Verdict {
  return direction === "de_en" ? checkEnglish(word, input) : checkGerman(word, input);
}
