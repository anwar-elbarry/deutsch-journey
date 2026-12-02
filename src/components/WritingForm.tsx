"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { submitWriting, type CorrectState } from "@/app/actions";
import type { PractiseWord } from "@/lib/vocab";
import { usesWord } from "@/lib/word-match";
import { promptText, WRITING_TASKS } from "@/lib/content/writing-tasks";
import DeWord from "./DeWord";
import { useT } from "./LangProvider";

const SHOWN = 5;

export default function WritingForm({
  suggestedTopic,
  topics,
  words,
}: {
  suggestedTopic: string;
  topics: string[];
  /** The learner's words, most useful first. Five are shown at a time. */
  words: PractiseWord[];
}) {
  const router = useRouter();
  const { t, lang } = useT();
  const [state, action, pending] = useActionState<CorrectState, FormData>(submitWriting, {});
  const [topic, setTopic] = useState(suggestedTopic);
  const [text, setText] = useState("");
  // The first five words at first (same on server and client), other ones on 🎲.
  const [shown, setShown] = useState<PractiseWord[]>(() => words.slice(0, SHOWN));
  const used = shown.filter((w) => usesWord(text, w.german));
  // Exam task (Goethe B1/B2 format) or a free topic ("").
  const [taskId, setTaskId] = useState("");
  const [promptIndex, setPromptIndex] = useState(0);
  const task = WRITING_TASKS.find((x) => x.id === taskId);
  const prompt = task?.prompts[promptIndex % task.prompts.length];
  // Countdown for the exam time; it only informs, it never blocks the text.
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (endsAt === null) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [endsAt]);
  const secondsLeft = endsAt === null ? null : Math.max(0, Math.round((endsAt - now) / 1000));
  const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

  const chooseTask = (id: string) => {
    setTaskId(id);
    setPromptIndex(Math.floor(Math.random() * 3));
    setEndsAt(null);
  };

  const otherWords = () => {
    const current = new Set(shown.map((w) => w.german));
    const fresh = words.filter((w) => !current.has(w.german));
    const pool = [...fresh, ...shown].slice(0, Math.max(SHOWN, fresh.length));
    setShown([...pool].sort(() => Math.random() - 0.5).slice(0, SHOWN));
  };

  useEffect(() => {
    if (state.writingId) {
      setText("");
      router.push(`/schreiben?id=${state.writingId}`);
    }
  }, [state.writingId, router]);

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <form action={action} className="stack">
      <label>
        {t("write.task")}
        <select name="task_id" value={taskId} onChange={(e) => chooseTask(e.target.value)}>
          <option value="">{t("write.taskFree")}</option>
          {WRITING_TASKS.map((x) => (
            <option key={x.id} value={x.id}>
              {t("write.taskOption", { exam: x.exam, part: x.part, type: x.type[lang], words: x.words, minutes: x.minutes })}
            </option>
          ))}
        </select>
      </label>
      {task && prompt ? (
        <div className="exam-task" lang="de">
          <div className="row between" style={{ alignItems: "flex-start", flexWrap: "nowrap" }}>
            <p style={{ margin: 0 }}>{prompt.situation}</p>
            <button
              type="button"
              className="ghost"
              title={t("write.anotherSituation")}
              onClick={() => setPromptIndex((i) => i + 1)}
            >
              🎲
            </button>
          </div>
          <div className="small muted mt" lang={lang}>
            {t("write.points")}
          </div>
          <ul className="small" style={{ margin: "4px 0 0", paddingLeft: 18 }}>
            {prompt.points.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <div className="row small mt" lang={lang}>
            {secondsLeft === null ? (
              <button
                type="button"
                className="small"
                onClick={() => {
                  setNow(Date.now());
                  setEndsAt(Date.now() + task.minutes * 60_000);
                }}
              >
                {t("write.timerStart", { min: task.minutes })}
              </button>
            ) : secondsLeft > 0 ? (
              <span className="badge">{t("write.timeLeft", { time: clock(secondsLeft) })}</span>
            ) : (
              <span className="badge bad">{t("write.timeUp")}</span>
            )}
          </div>
          <input type="hidden" name="topic" value={promptText(prompt)} />
        </div>
      ) : (
        <label>
          {t("write.topic")}
          <div className="row" style={{ flexWrap: "nowrap" }}>
            <input name="topic" value={topic} onChange={(e) => setTopic(e.target.value)} style={{ flex: 1 }} />
            <button
              type="button"
              className="ghost"
              title={t("write.anotherTopic")}
              onClick={() => setTopic(topics[Math.floor(Math.random() * topics.length)])}
            >
              🎲
            </button>
          </div>
        </label>
      )}
      {shown.length > 0 && (
        <div className="use-words">
          <div className="row between small">
            <span>
              {t("write.useWords")}{" "}
              <span className="muted">· {t("write.useWordsCount", { n: used.length, total: shown.length })}</span>
            </span>
            {words.length > SHOWN && (
              <button type="button" className="ghost small" title={t("write.otherWords")} onClick={otherWords}>
                🎲
              </button>
            )}
          </div>
          <div className="chips">
            {shown.map((w) => {
              const on = used.includes(w);
              return (
                <span key={w.german} className={`word-chip ${on ? "used" : ""}`} lang="de">
                  {on ? "✓ " : ""}
                  <strong>{on ? w.german : <DeWord text={w.german} />}</strong> <span lang="en">{w.english}</span>
                </span>
              );
            })}
          </div>
          <p className="small muted">{t("write.useWordsHint")}</p>
          <input type="hidden" name="target_words" value={JSON.stringify(shown.map((w) => w.german))} />
        </div>
      )}
      <label>
        {t("write.text")}
        <textarea
          name="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={
            !task
              ? "Ich heiße … Ich bin … Jahre alt. Ich wohne in …"
              : task.type.de.includes("Forum")
                ? "Ich finde …, weil …"
                : task.register === "Sie"
                ? "Sehr geehrte Frau … / Sehr geehrter Herr …,"
                : "Liebe … / Lieber …,"
          }
          spellCheck={false}
          required
        />
      </label>
      {state.error && <div className="error-box small">{state.error}</div>}
      <div className="row between">
        {task ? (
          <span className={`small ${wordCount >= task.words * 0.9 ? "logged-ok" : "muted"}`}>
            {t("write.wordsTarget", { n: wordCount, target: task.words })}
          </span>
        ) : (
          <span className="small muted">{t("write.words", { n: wordCount })}</span>
        )}
        <button className="primary" disabled={pending || wordCount === 0}>
          {pending ? t("write.correcting") : t("write.submit")}
        </button>
      </div>
    </form>
  );
}
