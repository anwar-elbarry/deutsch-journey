"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { submitWriting, type CorrectState } from "@/app/actions";
import type { PractiseWord } from "@/lib/vocab";
import { usesWord } from "@/lib/word-match";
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
  const { t } = useT();
  const [state, action, pending] = useActionState<CorrectState, FormData>(submitWriting, {});
  const [topic, setTopic] = useState(suggestedTopic);
  const [text, setText] = useState("");
  // The first five words at first (same on server and client), other ones on 🎲.
  const [shown, setShown] = useState<PractiseWord[]>(() => words.slice(0, SHOWN));
  const used = shown.filter((w) => usesWord(text, w.german));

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
          placeholder="Ich heiße … Ich bin … Jahre alt. Ich wohne in …"
          spellCheck={false}
          required
        />
      </label>
      {state.error && <div className="error-box small">{state.error}</div>}
      <div className="row between">
        <span className="small muted">{t("write.words", { n: wordCount })}</span>
        <button className="primary" disabled={pending || wordCount === 0}>
          {pending ? t("write.correcting") : t("write.submit")}
        </button>
      </div>
    </form>
  );
}
