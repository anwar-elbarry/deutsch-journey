"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { submitWriting, type CorrectState } from "@/app/actions";
import { useT } from "./LangProvider";

export default function WritingForm({ suggestedTopic, topics }: { suggestedTopic: string; topics: string[] }) {
  const router = useRouter();
  const { t } = useT();
  const [state, action, pending] = useActionState<CorrectState, FormData>(submitWriting, {});
  const [topic, setTopic] = useState(suggestedTopic);
  const [text, setText] = useState("");

  useEffect(() => {
    if (state.writingId) {
      setText("");
      router.push(`/schreiben?id=${state.writingId}`);
    }
  }, [state.writingId, router]);

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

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
        <span className="small muted">{t("write.words", { n: words })}</span>
        <button className="primary" disabled={pending || words === 0}>
          {pending ? t("write.correcting") : t("write.submit")}
        </button>
      </div>
    </form>
  );
}
