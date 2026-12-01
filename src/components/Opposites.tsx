"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import { OPPOSITE_CATEGORIES, OPPOSITES, type Opposite, type OppositeCategory, type OppositeWord } from "@/lib/content/opposites";
import type { MessageKey } from "@/lib/i18n";
import { useT } from "./LangProvider";
import SpeakButton from "./SpeakButton";

type Filter = "all" | OppositeCategory;
const ROUND = 10;

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Typed answers: case, ß/ss and umlauts written as ae/oe/ue don't count. */
const loose = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/ß/g, "ss")
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/\s+/g, " ");

function Side({ word, tone }: { word: OppositeWord; tone: "a" | "b" }) {
  const Icon = word.icon;
  return (
    <div className={`opp-side opp-${tone}`}>
      <Icon className="opp-icon" size={40} strokeWidth={1.6} aria-hidden />
      <div className="opp-word" lang="de">
        {word.de}
      </div>
      <div className="small muted">{word.en}</div>
      <SpeakButton text={word.de} />
    </div>
  );
}

function PairCard({ pair }: { pair: Opposite }) {
  return (
    <div className="card opp-card">
      <div className="opp-split">
        <Side word={pair.a} tone="a" />
        <div className="opp-vs" aria-hidden>
          ↔
        </div>
        <Side word={pair.b} tone="b" />
      </div>
      <div className="opp-example">
        <div lang="de">
          {pair.example.de} <SpeakButton text={pair.example.de} />
        </div>
        <div className="small muted">{pair.example.en}</div>
      </div>
    </div>
  );
}

interface Task {
  pair: Opposite;
  /** Ask for b from a, or a from b. */
  flip: boolean;
  options: string[];
}

function makeRound(pairs: Opposite[]): Task[] {
  return shuffle(pairs)
    .slice(0, ROUND)
    .map((pair) => {
      const flip = Math.random() < 0.5;
      const answer = flip ? pair.a.de : pair.b.de;
      const others = shuffle(
        OPPOSITES.filter((p) => p.id !== pair.id && p.category === pair.category).flatMap((p) => [p.a.de, p.b.de]),
      ).slice(0, 3);
      return { pair, flip, options: shuffle([answer, ...others]) };
    });
}

function Quiz({ pairs }: { pairs: Opposite[] }) {
  const { t } = useT();
  const [mode, setMode] = useState<"choose" | "type">("choose");
  const [tasks, setTasks] = useState<Task[]>(() => []);
  const [idx, setIdx] = useState(0);
  const [given, setGiven] = useState("");
  const [verdict, setVerdict] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  // A new round whenever the category changes (shuffled on the client only).
  useEffect(() => {
    setTasks(makeRound(pairs));
    setIdx(0);
    setScore(0);
    setGiven("");
    setVerdict(null);
  }, [pairs]);

  useEffect(() => {
    if (verdict !== null) nextRef.current?.focus();
    else if (mode === "type") inputRef.current?.focus();
  }, [verdict, idx, mode]);

  if (tasks.length === 0) return null;
  const finished = idx >= tasks.length;
  if (finished) {
    return (
      <div className="card stack">
        <div className={score >= tasks.length * 0.8 ? "ok-box" : "error-box"}>
          <strong>{t("opp.score", { n: score, total: tasks.length })}</strong>
        </div>
        <div>
          <button
            className="primary"
            onClick={() => {
              setTasks(makeRound(pairs));
              setIdx(0);
              setScore(0);
              setGiven("");
              setVerdict(null);
            }}
          >
            {t("opp.newRound")}
          </button>
        </div>
      </div>
    );
  }

  const task = tasks[idx];
  const shown = task.flip ? task.pair.b : task.pair.a;
  const answer = task.flip ? task.pair.a.de : task.pair.b.de;
  const Icon = shown.icon;

  const check = (value: string) => {
    if (verdict !== null) return;
    const ok = loose(value) === loose(answer);
    setGiven(value);
    setVerdict(ok);
    if (ok) setScore((s) => s + 1);
  };

  return (
    <div className="card stack opp-quiz">
      <div className="row between small muted">
        <span>
          {idx + 1} / {tasks.length} · {t("opp.score", { n: score, total: idx })}
        </span>
        <div className="chips">
          {(["choose", "type"] as const).map((m) => (
            <button key={m} className={`chip ${mode === m ? "on" : ""}`} onClick={() => setMode(m)} disabled={verdict !== null}>
              {t(m === "choose" ? "opp.modeChoose" : "opp.modeType")}
            </button>
          ))}
        </div>
      </div>
      <div className="opp-prompt">
        <Icon size={56} strokeWidth={1.5} aria-hidden className="opp-icon" />
        <div className="opp-word big" lang="de">
          {shown.de} <SpeakButton text={shown.de} />
        </div>
        <div className="muted">{t("opp.prompt")}</div>
      </div>

      {mode === "choose" ? (
        <div className="options center">
          {task.options.map((o) => {
            const state = verdict === null ? "" : o === answer ? "right" : o === given ? "wrong" : "";
            return (
              <button key={o} lang="de" className={`option ${state}`} disabled={verdict !== null} onClick={() => check(o)}>
                {o}
              </button>
            );
          })}
        </div>
      ) : (
        <form
          className="row center"
          onSubmit={(e) => {
            e.preventDefault();
            check(given);
          }}
        >
          <input
            ref={inputRef}
            value={given}
            onChange={(e) => setGiven(e.target.value)}
            disabled={verdict !== null}
            placeholder={t("opp.placeholder")}
            lang="de"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            style={{ maxWidth: 260 }}
          />
          {verdict === null && (
            <button className="primary" disabled={!given.trim()}>
              {t("gram.check")}
            </button>
          )}
        </form>
      )}

      {verdict !== null && (
        <div className={verdict ? "ok-box" : "error-box"}>
          <strong>{verdict ? t("gram.right") : t("gram.wrong")}</strong>{" "}
          <span lang="de">
            {task.pair.a.de} ↔ {task.pair.b.de}
          </span>
          <div className="small" lang="de">
            {task.pair.example.de}
          </div>
          <div className="small muted">{task.pair.example.en}</div>
          <div className="mt">
            <button
              ref={nextRef}
              className="primary"
              onClick={() => {
                setIdx(idx + 1);
                setGiven("");
                setVerdict(null);
              }}
            >
              {t("gram.next")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Opposites() {
  const { t } = useT();
  const [filter, setFilter] = useState<Filter>("all");
  const [quiz, setQuiz] = useState(false);
  const pairs = useMemo(() => (filter === "all" ? OPPOSITES : OPPOSITES.filter((p) => p.category === filter)), [filter]);

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="row between">
        <div className="chips">
          {(["all", ...OPPOSITE_CATEGORIES] as Filter[]).map((c) => (
            <button key={c} className={`chip ${filter === c ? "on" : ""}`} onClick={() => setFilter(c)}>
              {t((c === "all" ? "opp.all" : `opp.cat.${c}`) as MessageKey)}
            </button>
          ))}
        </div>
        <button className={quiz ? "" : "primary"} onClick={() => setQuiz(!quiz)}>
          {quiz ? t("opp.cards") : t("opp.quiz")}
        </button>
      </div>

      {quiz ? (
        <Quiz pairs={pairs} />
      ) : (
        OPPOSITE_CATEGORIES.filter((c) => filter === "all" || c === filter).map((c) => (
          <section key={c}>
            <h2>{t(`opp.cat.${c}` as MessageKey)}</h2>
            <div className="opp-grid">
              {OPPOSITES.filter((p) => p.category === c).map((p) => (
                <PairCard key={p.id} pair={p} />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
