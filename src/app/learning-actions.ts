"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import { addDays, today } from "@/lib/dates";
import { requireAuth } from "@/lib/auth";
import { AiError, hasApiKey, MISTAKE_CATEGORIES } from "@/lib/ai";
import { generateDrill, generateWeeklyReview, REVIEW_TASK_CATEGORIES } from "@/lib/ai-learning";
import {
  addVocab,
  completeDrill,
  deleteDrill,
  deleteReview,
  deleteVocab,
  getDrill,
  getReview,
  recentMistakes,
  reviewVocab,
  saveDrill,
  saveReview,
  setReviewActions,
  weekStats,
} from "@/lib/learning";
import { getT } from "@/lib/lang";
import { currentPhase, getPhases, getSettings } from "@/lib/queries";
import { GRADES, type Grade } from "@/lib/srs";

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
export async function addWord(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAuth();
  const { t } = getT();
  const german = str(form, "german").slice(0, 200);
  const meaning = str(form, "meaning").slice(0, 300);
  if (!german || !meaning) return { error: t("vocab.needBoth") };
  if (!addVocab(german, meaning)) return { error: t("vocab.exists", { word: german }) };
  refreshAll();
  return { message: t("vocab.added", { word: german }) };
}

export async function removeWord(id: number) {
  await requireAuth();
  deleteVocab(id);
  refreshAll();
}

export async function gradeCard(id: number, grade: Grade) {
  await requireAuth();
  if (!GRADES.includes(grade)) return;
  reviewVocab(id, grade);
  // No refresh here: the review screen keeps its own queue and refreshes when the session ends.
}

export async function finishVocabSession() {
  await requireAuth();
  refreshAll();
}

// ---------- mistake drills ----------
export async function createDrill(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAuth();
  const category = str(form, "category");
  if (!(MISTAKE_CATEGORIES as readonly string[]).includes(category)) return { error: "Unknown mistake type." };
  if (!hasApiKey()) return { error: NO_KEY };

  let drillId: number;
  try {
    const drill = await generateDrill(category, recentMistakes(category));
    drillId = saveDrill(category, drill.title, drill.rule, drill.items);
  } catch (error) {
    return aiFailure(error);
  }
  refreshAll();
  redirect(`/uebungen?id=${drillId}`);
}

export async function submitDrill(form: FormData) {
  await requireAuth();
  const id = Number(str(form, "drill_id"));
  const drill = getDrill(id);
  if (!drill) return;
  completeDrill(
    id,
    drill.items.map((_, i) => str(form, `answer_${i}`)),
  );
  refreshAll();
  redirect(`/uebungen?id=${id}`);
}

export async function removeDrill(id: number) {
  await requireAuth();
  deleteDrill(id);
  refreshAll();
  redirect("/uebungen");
}

// ---------- weekly review ----------
export async function createReview(_prev: ActionState, _form: FormData): Promise<ActionState> {
  await requireAuth();
  if (!hasApiKey()) return { error: NO_KEY };

  let reviewId: number;
  try {
    const stats = weekStats(getSettings());
    const phase = currentPhase(getPhases());
    const review = await generateWeeklyReview(stats, phase?.name ?? "not started");
    reviewId = saveReview(stats, review);
  } catch (error) {
    return aiFailure(error);
  }
  refreshAll();
  redirect(`/rueckblick?id=${reviewId}`);
}

/** Turns one suggested action of a review into a task due in a week. */
export async function addReviewAction(reviewId: number, index: number) {
  await requireAuth();
  const review = getReview(reviewId);
  const action = review?.actions[index];
  if (!review || !action || action.added) return;
  const category = (REVIEW_TASK_CATEGORIES as readonly string[]).includes(action.category) ? action.category : "german";
  const d0 = today();
  getDb()
    .prepare("INSERT INTO tasks (title, phase_key, category, due_date, checkpoint, sort) VALUES (?, ?, ?, ?, 0, 99)")
    .run(action.title.slice(0, 300), currentPhase(getPhases())?.key ?? null, category, addDays(d0, 7));
  setReviewActions(
    reviewId,
    review.actions.map((a, i) => (i === index ? { ...a, added: true } : a)),
  );
  refreshAll();
}

export async function removeReview(id: number) {
  await requireAuth();
  deleteReview(id);
  refreshAll();
  redirect("/rueckblick");
}
