"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { logSession } from "@/app/actions";
import { explainAnswer, finishVocabSession, gradeCard, type ExplainResult } from "@/app/learning-actions";
import { checkAnswer, type Direction, type Reason, type Verdict } from "@/lib/answers";
import type { MessageKey } from "@/lib/i18n";
import { schedule, type Grade } from "@/lib/srs";
import type { SessionCards, StudyCard } from "@/lib/vocab";
import DeWord from "./DeWord";
import { useT } from "./LangProvider";

type Mode = "both" | Direction;
const MODES: { value: Mode; key: MessageKey }[] = [
  { value: "both", key: "vocab.modeBoth" },
  { value: "de_en", key: "vocab.modeDeEn" },
  { value: "en_de", key: "vocab.modeEnDe" },
];
const MODE_STORAGE = "dj-vocab-mode";
const UMLAUTS = ["ä", "ö", "ü", "ß", "Ä", "Ö", "Ü"];
const REASON_KEYS: Record<Reason, MessageKey> = {
  typo: "vocab.reasonTypo",
  capital: "vocab.reasonCapital",
  umlaut: "vocab.reasonUmlaut",
  article: "vocab.reasonArticle",
  noArticle: "vocab.reasonNoArticle",
};
const GRADE_FOR: Record<Verdict["result"], Grade> = { correct: "good", almost: "hard", wrong: "again" };
const SWIPE_DISTANCE = 70;
/** Cards in one extra practice round. */
const PRACTICE_SIZE = 20;

function speak(text: string) {
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "de-DE";
    u.rate = 0.9;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  } catch {
    /* speech is not available in this browser */
  }
}

export default function VocabReview({
  cards,
  practice = [],
  canExplain = false,
}: {
  cards: SessionCards;
  practice?: StudyCard[];
  /** An AI key is set: wrong answers get an explanation. */
  canExplain?: boolean;
}) {
  const { t } = useT();
  const [mode, setMode] = useState<Mode>("both");
  const [queue, setQueue] = useState<StudyCard[] | null>(null); // null = no session running
  // Practice round: answers are not saved, so the cards keep their schedule.
  const [practising, setPractising] = useState(false);
  const [input, setInput] = useState("");
  const [verdict, setVerdict] = useState<Verdict | null>(null); // null = still answering
  // AI explanation of a wrong answer, for the card and answer in `key` (stale answers are ignored).
  const [explained, setExplained] = useState<{ key: string; result: ExplainResult | null } | null>(null);
  const [score, setScore] = useState({ reviewed: 0, correct: 0 });
  const [finished, setFinished] = useState<{ reviewed: number; correct: number } | null>(null);
  const [dragX, setDragX] = useState(0);
  const [canSpeak, setCanSpeak] = useState(false);
  const [, startTransition] = useTransition();
  const startedAt = useRef(0);
  const touchStart = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setCanSpeak("speechSynthesis" in window);
    try {
      const saved = localStorage.getItem(MODE_STORAGE);
      if (saved === "de_en" || saved === "en_de" || saved === "both") setMode(saved);
    } catch {
      /* storage unavailable: the default direction is used */
    }
  }, []);

  const chooseMode = (m: Mode) => {
    setMode(m);
    try {
      localStorage.setItem(MODE_STORAGE, m);
    } catch {
      /* not saved, still works for this visit */
    }
  };

  const available = cards[mode];
  const practiceAvailable = mode === "both" ? practice : practice.filter((c) => c.direction === mode);
  const current = queue?.[0];

  // Put the cursor where the next key press is expected.
  useEffect(() => {
    if (!current) return;
    if (verdict) nextRef.current?.focus();
    else inputRef.current?.focus();
  }, [current, verdict]);

  const finish = useCallback(
    (result: { reviewed: number; correct: number }) => {
      setQueue(null);
      setVerdict(null);
      setInput("");
      setFinished(result);
      const minutes = Math.round((Date.now() - startedAt.current) / 6000) / 10;
      startTransition(async () => {
        if (result.reviewed > 0 && minutes >= 1) await logSession("anki", minutes, "Vokabeltrainer");
        await finishVocabSession();
      });
    },
    [startTransition],
  );

  /** Records the grade for the current card and moves to the next one. */
  const commit = useCallback(
    (grade: Grade) => {
      if (!queue || !current) return;
      if (!practising) startTransition(() => gradeCard(current.vocab_id, current.direction, grade));
      const next = schedule(
        { interval: current.interval_days, ease: current.ease, reps: current.reps, lapses: current.lapses },
        grade,
      );
      const rest = queue.slice(1);
      // A card answered wrongly comes back at the end of this session.
      const again = { ...current, interval_days: next.interval, ease: next.ease, reps: next.reps, lapses: next.lapses };
      const nextQueue = grade === "again" ? [...rest, again] : rest;
      const result = { reviewed: score.reviewed + 1, correct: score.correct + (grade === "again" ? 0 : 1) };
      setScore(result);
      setInput("");
      setVerdict(null);
      setDragX(0);
      if (nextQueue.length === 0) finish(result);
      else setQueue(nextQueue);
    },
    [queue, current, score, finish, startTransition, practising],
  );

  // Wrong or almost right: ask the AI why (in the background; moving on is never blocked).
  useEffect(() => {
    if (!canExplain || !current || !verdict || verdict.result === "correct") return;
    const answer = input.trim();
    if (answer.length < 2) return;
    const key = `${current.vocab_id}:${current.direction}:${answer.toLowerCase()}`;
    if (explained?.key === key) return;
    setExplained({ key, result: null });
    explainAnswer(current.vocab_id, current.direction, answer)
      .then((result) => setExplained((prev) => (prev?.key === key ? { key, result } : prev)))
      .catch(() => setExplained((prev) => (prev?.key === key ? { key, result: { error: "offline" } } : prev)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [verdict, current, canExplain]);

  const check = (answer: string) => {
    if (!current || verdict) return;
    setInput(answer);
    setVerdict(checkAnswer(current.direction, current, answer));
  };

  // Right arrow moves on once the answer is shown. Enter works through the focused "next" button.
  useEffect(() => {
    if (!current || !verdict) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") commit(GRADE_FOR[verdict.result]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, verdict, commit]);

  const begin = (list: StudyCard[], isPractice: boolean) => {
    startedAt.current = Date.now();
    setPractising(isPractice);
    setScore({ reviewed: 0, correct: 0 });
    setFinished(null);
    setVerdict(null);
    setInput("");
    setQueue(list);
  };
  const start = () => begin(available, false);
  // The hardest cards, in a new order each round.
  const startPractice = () =>
    begin([...practiceAvailable.slice(0, PRACTICE_SIZE)].sort(() => Math.random() - 0.5), true);

  const insert = (ch: string) => {
    const el = inputRef.current;
    if (!el) return;
    const from = el.selectionStart ?? input.length;
    const to = el.selectionEnd ?? input.length;
    setInput(input.slice(0, from) + ch + input.slice(to));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(from + ch.length, from + ch.length);
    });
  };

  // ---------- no session running ----------
  if (!queue || !current) {
    return (
      <div className="card">
        <h2>{t("vocab.session")}</h2>
        {finished && finished.reviewed > 0 && (
          <div className="ok-box" style={{ marginBottom: 12 }}>
            {t("vocab.finishedScore", { n: finished.reviewed, correct: finished.correct })}
          </div>
        )}
        <div className="small muted" style={{ marginBottom: 6 }}>
          {t("vocab.mode")}
        </div>
        <div className="chips">
          {MODES.map((m) => (
            <button key={m.value} className={`chip ${mode === m.value ? "on" : ""}`} onClick={() => chooseMode(m.value)}>
              {t(m.key)}
            </button>
          ))}
        </div>
        {available.length === 0 ? (
          <>
            <p className="muted mt">{t("vocab.nothingDue")}</p>
            {practiceAvailable.length > 0 && (
              <div className="mt">
                <button onClick={startPractice}>
                  {t("vocab.practise", { n: Math.min(PRACTICE_SIZE, practiceAvailable.length) })}
                </button>
                <p className="small muted" style={{ marginTop: 8 }}>
                  {t("vocab.practiseHint")}
                </p>
              </div>
            )}
          </>
        ) : (
          <div className="mt">
            <button className="primary" onClick={start}>
              {t("vocab.start", { n: available.length })}
            </button>
          </div>
        )}
      </div>
    );
  }

  // ---------- session ----------
  const toGerman = current.direction === "en_de";
  const defaultGrade = verdict ? GRADE_FOR[verdict.result] : "again";
  const swipe = verdict
    ? {
        onTouchStart: (e: React.TouchEvent) => {
          touchStart.current = e.touches[0].clientX;
        },
        onTouchMove: (e: React.TouchEvent) => {
          if (touchStart.current !== null) setDragX(e.touches[0].clientX - touchStart.current);
        },
        onTouchEnd: () => {
          touchStart.current = null;
          if (Math.abs(dragX) > SWIPE_DISTANCE) commit(defaultGrade);
          else setDragX(0);
        },
      }
    : {};

  return (
    <div className="card">
      <div className="row between">
        <span className="row small" style={{ gap: 6 }}>
          <span className="badge gold">{t(toGerman ? "vocab.modeEnDe" : "vocab.modeDeEn")}</span>
          {practising && <span className="badge">{t("vocab.practiceBadge")}</span>}
        </span>
        <span className="row small muted">
          {t("vocab.left", { n: queue.length })}
          <button className="ghost small" onClick={() => finish(score)}>
            {t("vocab.end")}
          </button>
        </span>
      </div>

      {/* The card has two faces and turns over when the answer is checked. Swiping moves the whole card. */}
      <div
        key={`${current.vocab_id}-${current.direction}-${score.reviewed}`}
        className="flip-scene"
        style={dragX ? { transform: `translateX(${dragX}px) rotate(${dragX / 25}deg)`, opacity: 1 - Math.min(0.6, Math.abs(dragX) / 300) } : undefined}
        {...swipe}
      >
        <div className={`flip-inner ${verdict ? "flipped" : ""}`}>
          {/* Front: the question. Arabic is shown only when the answer is the German word. */}
          <div className="flashcard flip-face flip-front" aria-hidden={verdict !== null}>
            {toGerman ? (
              <>
                <div className="flash-front">{current.english}</div>
                {current.arabic && (
                  <div className="flash-arabic" lang="ar" dir="rtl">
                    {current.arabic}
                  </div>
                )}
              </>
            ) : (
              <div className="flash-front" lang="de">
                <DeWord text={current.german} />
                {canSpeak && !verdict && (
                  <button type="button" className="ghost speak" title={t("vocab.listen")} onClick={() => speak(current.german)}>
                    🔊
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Back: the whole word. It stays hidden until the card has turned. */}
          <div className={`flashcard flip-face flip-back ${verdict ? `is-${verdict.result}` : ""}`} aria-hidden={verdict === null}>
            <div className="flash-front" lang="de">
              <DeWord text={current.german} />
              {canSpeak && verdict && (
                <button type="button" className="ghost speak" title={t("vocab.listen")} onClick={() => speak(current.german)}>
                  🔊
                </button>
              )}
            </div>
            {current.plural && (
              <div className="small muted">
                Plural: <DeWord text={current.plural} plural />
              </div>
            )}
            <div className="flash-back">
              {current.english}
              {current.alternatives.length > 0 && <span className="small muted"> · {current.alternatives.join(", ")}</span>}
            </div>
            {current.arabic && (
              <div className="flash-arabic" lang="ar" dir="rtl">
                {current.arabic}
              </div>
            )}
            {current.example && (
              <div className="small flash-example" lang="de">
                {current.example}
              </div>
            )}
          </div>
        </div>
      </div>

      {!verdict ? (
        <form
          className="stack mt"
          onSubmit={(e) => {
            e.preventDefault();
            check(input);
          }}
        >
          <input
            ref={inputRef}
            className="answer"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            lang={toGerman ? "de" : "en"}
            placeholder={t(toGerman ? "vocab.typeGerman" : "vocab.typeEnglish")}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            aria-label={t(toGerman ? "vocab.typeGerman" : "vocab.typeEnglish")}
          />
          {toGerman && (
            <div className="chips">
              {UMLAUTS.map((ch) => (
                <button key={ch} type="button" className="chip" tabIndex={-1} onClick={() => insert(ch)}>
                  {ch}
                </button>
              ))}
            </div>
          )}
          <div className="row">
            <button className="primary">{t("vocab.check")}</button>
            <button type="button" className="ghost" onClick={() => check("")}>
              {t("vocab.dontKnow")}
            </button>
          </div>
        </form>
      ) : (
        <div className="stack mt">
          <div className={verdict.result === "correct" ? "ok-box" : verdict.result === "almost" ? "warn-box" : "error-box"}>
            <strong>{t(verdict.result === "correct" ? "vocab.correct" : verdict.result === "almost" ? "vocab.almost" : "vocab.wrong")}</strong>
            {verdict.reason && <> {t(REASON_KEYS[verdict.reason])}</>}
            {verdict.result !== "correct" && input.trim() && (
              <div className="small">{t("vocab.yourAnswer", { answer: input.trim() })}</div>
            )}
          </div>
          {verdict.result !== "correct" &&
            explained &&
            explained.key === `${current.vocab_id}:${current.direction}:${input.trim().toLowerCase()}` && (
              <div className="explain-box" aria-live="polite">
                {explained.result === null ? (
                  <span className="muted small">💡 {t("vocab.explaining")}</span>
                ) : "feedback" in explained.result ? (
                  <>
                    <div className="row small" style={{ gap: 8 }}>
                      <strong>💡 {t("vocab.why")}</strong>
                      <span className={`badge ${explained.result.feedback.kind === "synonym" ? "ok" : explained.result.feedback.kind === "different" ? "bad" : "warn"}`}>
                        {t(`vocab.kind.${explained.result.feedback.kind}` as MessageKey)}
                      </span>
                    </div>
                    <p className="small">{explained.result.feedback.explanation}</p>
                    {explained.result.feedback.example && (
                      <p className="small muted" lang="de">
                        {explained.result.feedback.example}
                      </p>
                    )}
                    {explained.result.feedback.kind === "synonym" && <p className="small ok-text">{t("vocab.alsoRight")}</p>}
                  </>
                ) : null}
              </div>
            )}
          <div className="row">
            <button ref={nextRef} className="primary" onClick={() => commit(defaultGrade)}>
              {t("vocab.nextCard")}
            </button>
            {verdict.result !== "correct" ? (
              <button className="ghost" onClick={() => commit("good")}>
                {t("vocab.iWasRight")}
              </button>
            ) : (
              <button className="ghost" onClick={() => commit("easy")}>
                {t("vocab.tooEasy")}
              </button>
            )}
          </div>
          <p className="small muted">{t("vocab.swipeHint")}</p>
        </div>
      )}
    </div>
  );
}
