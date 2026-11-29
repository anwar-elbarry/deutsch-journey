// Spaced repetition for the vocabulary trainer: a simplified SM-2 schedule (the algorithm family Anki uses).

export const GRADES = ["again", "hard", "good", "easy"] as const;
export type Grade = (typeof GRADES)[number];

export interface CardState {
  /** Days until the next review. 0 for a new card. */
  interval: number;
  /** Growth factor of the interval. Starts at 2.5, never below 1.3. */
  ease: number;
  /** Successful reviews in a row. */
  reps: number;
  lapses: number;
}

const MIN_EASE = 1.3;

/** The card's state after a review. `interval` 0 means "show it again today". */
export function schedule(card: CardState, grade: Grade): CardState {
  if (grade === "again") {
    return { interval: 0, ease: Math.max(MIN_EASE, card.ease - 0.2), reps: 0, lapses: card.lapses + 1 };
  }
  if (grade === "hard") {
    return {
      interval: Math.max(1, Math.round(card.interval * 1.2)),
      ease: Math.max(MIN_EASE, card.ease - 0.15),
      reps: card.reps + 1,
      lapses: card.lapses,
    };
  }
  if (grade === "good") {
    const interval = card.reps === 0 ? 1 : card.reps === 1 ? 3 : Math.max(card.interval + 1, Math.round(card.interval * card.ease));
    return { interval, ease: card.ease, reps: card.reps + 1, lapses: card.lapses };
  }
  // easy
  const interval = card.reps === 0 ? 4 : Math.max(card.interval + 2, Math.round(card.interval * card.ease * 1.3));
  return { interval, ease: card.ease + 0.15, reps: card.reps + 1, lapses: card.lapses };
}

/** Short label for a grade button, e.g. "3 d". */
export function intervalLabel(days: number): string {
  if (days <= 0) return "< 10 min";
  if (days < 30) return `${days} d`;
  if (days < 365) return `${Math.round(days / 30)} mo`;
  return `${(days / 365).toFixed(1)} y`;
}
