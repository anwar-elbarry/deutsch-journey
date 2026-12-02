"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getDb, syncAutoTasks } from "@/lib/db";
import { addDays, today } from "@/lib/dates";
import { requireAuth } from "@/lib/auth";
import { AiError, hasApiKey, MISTAKE_CATEGORIES } from "@/lib/ai";
import {
  CARD_FOCUS,
  CARD_SOURCES,
  generateCards,
  generateDrill,
  generateWeeklyReview,
  REVIEW_TASK_CATEGORIES,
  type CardFocus,
  type CardSource,
  explainDrillAnswers,
  explainVocabAnswer,
  type AnswerFeedback,
} from "@/lib/ai-learning";
import { DIRECTIONS, type Direction, type WordData } from "@/lib/answers";
import {
  completeDrill,
  deleteDrill,
  deleteReview,
  getDrill,
  getReview,
  recentMistakes,
  saveDrill,
  saveReview,
  setReviewActions,
  weekStats,
  acceptDrillAnswer,
  isCorrect,
  saveDrillFeedback,
} from "@/lib/learning";
import { getT } from "@/lib/lang";
import { currentPhase, getPhases, getSettings, getWritings } from "@/lib/queries";
import { GRADES, type Grade } from "@/lib/srs";
import { addWord, deleteWord, existingGerman, getWordData, reviewCard, updateWord, type NewWord } from "@/lib/vocab";

export interface ActionState {
  error?: string;
  message?: string;
}

function str(form: FormData, key: string): string {
  return String(form.get(key) ?? "").trim();
}

function refreshAll() {
  revalidatePath("/", "layout");
}

function aiFailure(error: unknown): ActionState {
  if (error instanceof AiError) return { error: error.message };
  console.error(error);
  return { error: "Something went wrong. Check the server logs." };
}

const NO_KEY = "No API key set. Add your OpenRouter key in the settings.";

// ---------- vocabulary trainer ----------
function splitAlternatives(s: string): string[] {
  return s
    .split(/[,;/]/)
    .map((x) => x.trim())
    .filter(Boolean);
}

/** Adds one word typed by hand. */
export async function addWordManual(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAuth();
  const { t } = await getT();
  const german = str(form, "german");
  const english = str(form, "english");
  if (!german || !english) return { error: t("vocab.needBoth") };
  const added = await addWord({
    german,
    english,
    arabic: str(form, "arabic"),
    alternatives: splitAlternatives(str(form, "alternatives")),
    example: str(form, "example"),
  });
  if (!added) return { error: t("vocab.exists", { word: german }) };
  refreshAll();
  return { message: t("vocab.added", { word: german }) };
}

export interface PreviewCard extends WordData {
  /** True when this German entry is already in the list. */
  exists: boolean;
}

export interface GenerateState {
  error?: string;
  cards?: PreviewCard[];
  /** Changes with every generation, so the preview list resets. */
  batch?: number;
}

/** Asks the AI for cards. Nothing is saved: the cards come back as a preview to check and choose from. */
export async function generateVocab(_prev: GenerateState, form: FormData): Promise<GenerateState> {
  await requireAuth();
  const { t } = await getT();
  const source = str(form, "source") as CardSource;
  const focus = str(form, "focus") as CardFocus;
  if (!CARD_SOURCES.includes(source)) return { error: "Unknown source." };
  if (!(await hasApiKey())) return { error: NO_KEY };

  let input = str(form, "input").slice(0, 3000);
  let count = Number(str(form, "count")) || 10;
  if (source === "texts") {
    input = (await getWritings(8))
      .map((w) => w.corrected)
      .join("\n\n")
      .slice(0, 6000);
    if (!input) return { error: t("vocab.noTexts") };
  } else if (!input) {
    return { error: t(source === "topic" ? "vocab.needTopic" : "vocab.needWords") };
  }
  if (source === "words") count = input.split("\n").filter((l) => l.trim()).length;

  try {
    const existing = await existingGerman();
    const have = new Set(existing.map((g) => g.toLowerCase()));
    const cards = await generateCards({
      source,
      input,
      count,
      focus: CARD_FOCUS.includes(focus) ? focus : "all",
      existing,
    });
    return { cards: cards.map((c) => ({ ...c, exists: have.has(c.german.trim().toLowerCase()) })), batch: Date.now() };
  } catch (error) {
    return aiFailure(error);
  }
}

/** Saves the cards chosen in the preview. */
export async function saveCards(cards: WordData[], source: string): Promise<{ added: number; skipped: number }> {
  await requireAuth();
  const label = (CARD_SOURCES as readonly string[]).includes(source) ? source : "manual";
  let added = 0;
  const list = Array.isArray(cards) ? cards.slice(0, 60) : [];
  for (const c of list) {
    if (c && typeof c.german === "string" && typeof c.english === "string" && (await addWord(c, label))) added++;
  }
  refreshAll();
  return { added, skipped: list.length - added };
}

export async function editWord(id: number, word: NewWord): Promise<{ error?: string }> {
  await requireAuth();
  const { t } = await getT();
  const result = await updateWord(id, {
    german: String(word?.german ?? ""),
    english: String(word?.english ?? ""),
    arabic: String(word?.arabic ?? ""),
    plural: String(word?.plural ?? ""),
    example: String(word?.example ?? ""),
    alternatives: Array.isArray(word?.alternatives) ? word.alternatives.map(String) : [],
  });
  if (result === "invalid") return { error: t("vocab.needBoth") };
  if (result === "exists") return { error: t("vocab.exists", { word: String(word.german) }) };
  refreshAll();
  return {};
}

export async function removeWord(id: number) {
  await requireAuth();
  if (!Number.isInteger(id)) return;
  await deleteWord(id);
  refreshAll();
}

export type ExplainResult = { feedback: AnswerFeedback } | { error: string };

/** Why a vocabulary answer was wrong (AI), saved per card and answer so the same mistake needs no new AI call. */
export async function explainAnswer(vocabId: number, direction: Direction, given: string): Promise<ExplainResult> {
  await requireAuth();
  const answer = String(given ?? "").replace(/\s+/g, " ").trim().slice(0, 120);
  if (!Number.isInteger(vocabId) || !DIRECTIONS.includes(direction) || answer.length < 2) return { error: "invalid" };
  if (!(await hasApiKey())) return { error: NO_KEY };
  const key = `${vocabId}:${direction}:${answer.toLowerCase()}`;
  const sql = await getDb();
  const [cached] = await sql<{ payload: string }[]>`SELECT payload FROM vocab_feedback WHERE cache_key = ${key}`;
  if (cached) return { feedback: JSON.parse(cached.payload) as AnswerFeedback };
  const word = await getWordData(vocabId);
  if (!word) return { error: "invalid" };
  try {
    const feedback = await explainVocabAnswer({ word, direction, given: answer });
    await sql`
      INSERT INTO vocab_feedback (cache_key, vocab_id, payload) VALUES (${key}, ${vocabId}, ${JSON.stringify(feedback)})
      ON CONFLICT (cache_key) DO NOTHING`;
    return { feedback };
  } catch (error) {
    return { error: error instanceof AiError ? error.message : "The explanation could not be loaded." };
  }
}

export async function gradeCard(vocabId: number, direction: Direction, grade: Grade) {
  await requireAuth();
  if (!GRADES.includes(grade) || !DIRECTIONS.includes(direction)) return;
  if (!Number.isInteger(vocabId)) return;
  await reviewCard(vocabId, direction, grade);
  // No refresh here: the review screen keeps its own queue and refreshes when the session ends.
}

export async function finishVocabSession() {
  await requireAuth();
  await syncAutoTasks();
  refreshAll();
}

// ---------- mistake drills ----------
export async function createDrill(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAuth();
  const category = str(form, "category");
  if (!(MISTAKE_CATEGORIES as readonly string[]).includes(category)) return { error: "Unknown mistake type." };
  if (!(await hasApiKey())) return { error: NO_KEY };

  let drillId: number;
  try {
    const drill = await generateDrill(category, await recentMistakes(category));
    drillId = await saveDrill(category, drill.title, drill.rule, drill.items);
  } catch (error) {
    return aiFailure(error);
  }
  refreshAll();
  redirect(`/uebungen?id=${drillId}`);
}

export async function submitDrill(form: FormData) {
  await requireAuth();
  const id = Number(str(form, "drill_id"));
  const drill = await getDrill(id);
  if (!drill) return;
  await completeDrill(
    id,
    drill.items.map((_, i) => str(form, `answer_${i}`)),
  );
  refreshAll();
  redirect(`/uebungen?id=${id}`);
}

/**
 * Explains all wrong answers of a finished drill in one AI request and saves the explanations with the drill.
 * Answers left empty are skipped (the rule's explanation is enough there).
 */
export async function explainDrill(id: number): Promise<{ error?: string }> {
  await requireAuth();
  const drill = Number.isInteger(id) ? await getDrill(id) : undefined;
  if (!drill || !drill.completed_at || drill.feedback) return {};
  if (!(await hasApiKey())) return { error: NO_KEY };
  const wrong = drill.items
    .map((item, index) => ({ ...item, index, given: (drill.answers?.[index] ?? "").trim() }))
    .filter((it) => it.given && !isCorrect(it, it.given, drill.category));
  try {
    const feedback = wrong.length ? await explainDrillAnswers({ title: drill.title, rule: drill.rule, items: wrong }) : {};
    await saveDrillFeedback(drill.id, feedback);
  } catch (error) {
    return aiFailure(error);
  }
  revalidatePath("/uebungen");
  return {};
}

export async function acceptDrillAnswerAction(id: number, index: number) {
  await requireAuth();
  if (!Number.isInteger(id) || !Number.isInteger(index)) return;
  await acceptDrillAnswer(id, index);
  refreshAll();
}

export async function removeDrill(id: number) {
  await requireAuth();
  if (Number.isInteger(id)) await deleteDrill(id);
  refreshAll();
  redirect("/uebungen");
}

// ---------- weekly review ----------
export async function createReview(_prev: ActionState, _form: FormData): Promise<ActionState> {
  await requireAuth();
  if (!(await hasApiKey())) return { error: NO_KEY };

  let reviewId: number;
  try {
    const stats = await weekStats(await getSettings());
    const phase = currentPhase(await getPhases());
    const review = await generateWeeklyReview(stats, phase?.name ?? "not started");
    reviewId = await saveReview(stats, review);
  } catch (error) {
    return aiFailure(error);
  }
  refreshAll();
  redirect(`/rueckblick?id=${reviewId}`);
}

/** Turns one suggested action of a review into a task due in a week. */
export async function addReviewAction(reviewId: number, index: number) {
  await requireAuth();
  const review = await getReview(reviewId);
  const action = review?.actions[index];
  if (!review || !action || action.added) return;
  const category = (REVIEW_TASK_CATEGORIES as readonly string[]).includes(action.category) ? action.category : "german";
  const d0 = today();
  const sql = await getDb();
  await sql`
    INSERT INTO tasks (title, phase_key, category, due_date, checkpoint, sort)
    VALUES (${action.title.slice(0, 300)}, ${currentPhase(await getPhases())?.key ?? null}, ${category}, ${addDays(d0, 7)}, 0, 99)`;
  await setReviewActions(
    reviewId,
    review.actions.map((a, i) => (i === index ? { ...a, added: true } : a)),
  );
  refreshAll();
}

export async function removeReview(id: number) {
  await requireAuth();
  if (Number.isInteger(id)) await deleteReview(id);
  refreshAll();
  redirect("/rueckblick");
}
