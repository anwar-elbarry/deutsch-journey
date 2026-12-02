"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { explainGrammar, saveGrammarAnswers, type GrammarAnswer, type GrammarExplainResult } from "@/app/grammar-actions";
import { isRight, questionText, rightAnswer, type Question } from "@/lib/content/grammar";
import { useT } from "./LangProvider";

export interface QuizItem {
  ruleId: string;
  ruleTitle: string;
  q: Question;
}

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * One question at a time with feedback: fill the gap, choose, or put the words in order.
 * At the end the answers are saved (wrong ones go to the mistakes list) and, for a rule test, the score.
 */
export default function GrammarQuiz({
  items,
  testOf,
  startLabel,
  showRule = false,
  canExplain = false,
}: {
  items: QuizItem[];
  /** Rule id when this is the full test of one rule (the score is saved). */
  testOf?: string;
  startLabel: string;
  /** Show which rule a question belongs to (mixed mistakes). */
  showRule?: boolean;
  /** An AI key is set: wrong answers get an explanation. */
  canExplain?: boolean;
}) {
  const { t } = useT();
  const [queue, setQueue] = useState<QuizItem[] | null>(null);
  const [words, setWords] = useState<string[]>([]); // shuffled words of an order question
  const [picked, setPicked] = useState<number[]>([]);
  const [idx, setIdx] = useState(0);
  const [given, setGiven] = useState("");
  const [verdict, setVerdict] = useState<boolean | null>(null);
  const [answers, setAnswers] = useState<GrammarAnswer[]>([]);
  const [done, setDone] = useState(false);
  // AI explanation of the current wrong answer (`key` = question + answer, so a late answer for another question is ignored).
  const [explained, setExplained] = useState<{ key: string; result: GrammarExplainResult | null } | null>(null);
  const [, startSave] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  const current = queue?.[idx];

  const prepare = (item: QuizItem | undefined) => {
    setExplained(null);
    setGiven("");
    setVerdict(null);
    setPicked([]);
    setWords(item?.q.type === "order" ? shuffle(item.q.words) : []);
  };

  const start = () => {
    const list = shuffle(items);
    setQueue(list);
    setIdx(0);
    setAnswers([]);
    setDone(false);
    prepare(list[0]);
  };

  useEffect(() => {
    if (!current) return;
    if (verdict !== null) nextRef.current?.focus();
    else if (current.q.type === "gap") inputRef.current?.focus();
  }, [current, verdict]);

  const check = (answer: string) => {
    if (!current || verdict !== null) return;
    const ok = isRight(current.q, answer);
    setGiven(answer);
    setVerdict(ok);
    setAnswers((a) => [...a, { ruleId: current.ruleId, questionId: current.q.id, correct: ok, given: answer }]);
    if (!ok && canExplain && answer.trim()) {
      const key = `${current.ruleId}:${current.q.id}:${answer.trim().toLowerCase()}`;
      setExplained({ key, result: null });
      explainGrammar(current.ruleId, current.q.id, answer)
        .then((result) => setExplained((prev) => (prev?.key === key ? { key, result } : prev)))
        .catch(() => setExplained((prev) => (prev?.key === key ? { key, result: { error: "offline" } } : prev)));
    } else {
      setExplained(null);
    }
  };

  const next = () => {
    if (!queue) return;
    if (idx + 1 < queue.length) {
      setIdx(idx + 1);
      prepare(queue[idx + 1]);
    } else {
      setDone(true);
      startSave(() => saveGrammarAnswers(answers, testOf));
    }
  };

  // ---------- before the start ----------
  if (!queue) {
    return (
      <button className="primary" onClick={start} disabled={items.length === 0}>
        {startLabel}
      </button>
    );
  }

  // ---------- result ----------
  if (done) {
    const score = answers.filter((a) => a.correct).length;
    const pct = Math.round((score / answers.length) * 100);
    const wrong = answers.filter((a) => !a.correct);
    return (
      <div className="stack">
        <div className={pct >= 80 ? "ok-box" : "error-box"}>
          <strong>{t("gram.result", { score, total: answers.length, pct })}</strong>
          {testOf && <div className="small">{pct >= 80 ? t("gram.resultMastered") : t("gram.resultMore")}</div>}
          {wrong.length > 0 && <div className="small">{t("gram.mistakesSaved", { n: wrong.length })}</div>}
        </div>
        {wrong.length > 0 && (
          <div className="stack" style={{ gap: 8 }}>
            {wrong.map((a) => {
              const item = queue.find((i) => i.ruleId === a.ruleId && i.q.id === a.questionId)!;
              return (
                <div key={`${a.ruleId}:${a.questionId}`} className="mistake">
                  <div className="small muted">{questionText(item.q)}</div>
                  <div className="row small">
                    <span className="wrong">{a.given || "–"}</span> → <span className="right">{rightAnswer(item.q)}</span>
                  </div>
                  <div className="small muted">{item.q.why}</div>
                </div>
              );
            })}
          </div>
        )}
        <div>
          <button onClick={start}>{t("gram.again")}</button>
        </div>
      </div>
    );
  }

  if (!current) return null;
  const q = current.q;

  // ---------- one question ----------
  return (
    <div className="quiz stack">
      <div className="row between small muted">
        <span>{t("gram.question", { n: idx + 1, total: queue.length })}</span>
        {showRule && <span className="badge">{current.ruleTitle}</span>}
      </div>
      <div className="bar">
        <span style={{ width: `${(idx / queue.length) * 100}%` }} />
      </div>

      {q.type === "gap" && (
        <form
          className="quiz-q"
          lang="de"
          onSubmit={(e) => {
            e.preventDefault();
            check(given);
          }}
        >
          {q.q.split("___").map((part, i, all) => (
            <span key={i}>
              {part}
              {i < all.length - 1 && (
                <input
                  ref={inputRef}
                  className="gap-input"
                  value={given}
                  onChange={(e) => setGiven(e.target.value)}
                  disabled={verdict !== null}
                  aria-label={t("gram.answer")}
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                />
              )}
            </span>
          ))}
          {verdict === null && (
            <div className="mt">
              <button className="primary" disabled={!given.trim()}>
                {t("gram.check")}
              </button>
            </div>
          )}
        </form>
      )}

      {q.type === "choice" && (
        <div className="stack">
          <div className="quiz-q" lang="de">
            {q.q}
          </div>
          <div className="options">
            {q.options.map((o) => {
              const state = verdict === null ? "" : o === q.answer ? "right" : o === given ? "wrong" : "";
              return (
                <button key={o} lang="de" className={`option ${state}`} disabled={verdict !== null} onClick={() => check(o)}>
                  {o}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {q.type === "order" && (
        <div className="stack">
          <div className="small muted">{t("gram.orderHint")}</div>
          <div className="order-line" lang="de">
            {q.prefix && <span className="muted">{q.prefix} </span>}
            {picked.map((wi, i) => (
              <button
                key={`${wi}-${i}`}
                className="word-tile on"
                disabled={verdict !== null}
                onClick={() => setPicked(picked.filter((_, j) => j !== i))}
              >
                {words[wi]}
              </button>
            ))}
            {picked.length === 0 && <span className="muted">…</span>}
            {/* Shows whether the sentence is a statement, a question or a command. */}
            <span className="order-end" aria-hidden>
              {q.end ?? "."}
            </span>
          </div>
          <div className="order-pool" lang="de">
            {words.map((w, wi) =>
              picked.includes(wi) ? null : (
                <button key={wi} className="word-tile" disabled={verdict !== null} onClick={() => setPicked([...picked, wi])}>
                  {w}
                </button>
              ),
            )}
          </div>
          {verdict === null && (
            <div className="row">
              <button
                className="primary"
                disabled={picked.length !== words.length}
                onClick={() => check(picked.map((i) => words[i]).join(" "))}
              >
                {t("gram.check")}
              </button>
              {picked.length > 0 && (
                <button className="ghost" onClick={() => setPicked([])}>
                  {t("gram.reset")}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {verdict !== null && (
        <div className="stack" style={{ gap: 10 }}>
          <div className={verdict ? "ok-box" : "error-box"}>
            <strong>{verdict ? t("gram.right") : t("gram.wrong")}</strong>{" "}
            {!verdict && (
              <span lang="de">
                {q.type === "order" && q.prefix ? `${q.prefix} ` : ""}
                {rightAnswer(q)}
                {q.type === "order" ? (q.end ?? ".") : ""}
              </span>
            )}
            <div className="small">{q.why}</div>
          </div>
          {!verdict && explained && (
            <div className="explain-box" aria-live="polite">
              {explained.result === null ? (
                <span className="muted small">💡 {t("vocab.explaining")}</span>
              ) : "feedback" in explained.result ? (
                <>
                  <strong className="small">💡 {t("gram.whyYours", { answer: given })}</strong>
                  <p className="small">{explained.result.feedback.explanation}</p>
                  {explained.result.feedback.tip && <p className="small muted">👉 {explained.result.feedback.tip}</p>}
                  {explained.result.feedback.also_correct && (
                    <div className="row small mt">
                      <span className="ok-text">{t("gram.alsoCorrect")}</span>
                      <button
                        className="small"
                        onClick={() => {
                          // Count the last answer as right, in the score and in what gets saved.
                          setAnswers((a) => a.map((x, i) => (i === a.length - 1 ? { ...x, correct: true } : x)));
                          setVerdict(true);
                          setExplained(null);
                        }}
                      >
                        {t("gram.countRight")}
                      </button>
                    </div>
                  )}
                </>
              ) : null}
            </div>
          )}
          <div>
            <button ref={nextRef} className="primary" onClick={next}>
              {idx + 1 < queue.length ? t("gram.next") : t("gram.finish")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

