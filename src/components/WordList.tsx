"use client";

import { useState, useTransition } from "react";
import { editWord, removeWord } from "@/app/learning-actions";
import type { CardState, Word } from "@/lib/vocab";
import DeWord from "./DeWord";
import { useT } from "./LangProvider";

const SHOWN = 100;

function CardBadge({ label, card, today }: { label: string; card: CardState; today: string }) {
  const { t } = useT();
  const state =
    card.due_date === null
      ? { cls: "gold", text: t("vocab.statusNew") }
      : card.due_date <= today
        ? { cls: "bad", text: t("vocab.due") }
        : { cls: "", text: `${card.interval_days} d` };
  return (
    <span className={`badge ${state.cls}`} title={card.due_date ?? ""}>
      {label}: {state.text}
    </span>
  );
}

function WordRow({ word, today }: { word: Word; today: string }) {
  const { t } = useT();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({
    german: word.german,
    english: word.english,
    alternatives: word.alternatives.join(", "),
    arabic: word.arabic,
    plural: word.plural,
    example: word.example,
  });
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const set = (k: keyof typeof draft) => (e: React.ChangeEvent<HTMLInputElement>) => setDraft({ ...draft, [k]: e.target.value });

  if (editing) {
    return (
      <div className="word-row editing">
        <div className="form-grid">
          <label>
            {t("vocab.german")}
            <input value={draft.german} lang="de" onChange={set("german")} />
          </label>
          <label>
            Plural
            <input value={draft.plural} lang="de" onChange={set("plural")} />
          </label>
          <label>
            {t("vocab.english")}
            <input value={draft.english} onChange={set("english")} />
          </label>
          <label>
            {t("vocab.alternatives")}
            <input value={draft.alternatives} onChange={set("alternatives")} />
          </label>
          <label>
            {t("vocab.arabic")}
            <input value={draft.arabic} lang="ar" dir="rtl" onChange={set("arabic")} />
          </label>
          <label>
            {t("vocab.example")}
            <input value={draft.example} lang="de" onChange={set("example")} />
          </label>
        </div>
        {error && <div className="error-box small">{error}</div>}
        <div className="row">
          <button
            className="primary"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const res = await editWord(word.id, {
                  ...draft,
                  alternatives: draft.alternatives
                    .split(/[,;/]/)
                    .map((x) => x.trim())
                    .filter(Boolean),
                });
                if (res.error) setError(res.error);
                else {
                  setError(null);
                  setEditing(false);
                }
              })
            }
          >
            {t("common.save")}
          </button>
          <button className="ghost" disabled={pending} onClick={() => setEditing(false)}>
            {t("vocab.cancel")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="word-row">
      <div className="word-main">
        <strong>
          <DeWord text={word.german} />
        </strong>
        {word.plural && (
          <span className="small muted" lang="de">
            {" "}
            · <DeWord text={word.plural} plural />
          </span>
        )}
        <div>
          {word.english}
          {word.alternatives.length > 0 && <span className="small muted"> · {word.alternatives.join(", ")}</span>}
          {word.arabic && (
            <span lang="ar" dir="rtl" className="word-arabic">
              {word.arabic}
            </span>
          )}
        </div>
        <div className="row small" style={{ gap: 6, marginTop: 4 }}>
          <CardBadge label="DE→EN" card={word.cards.de_en} today={today} />
          <CardBadge label="EN→DE" card={word.cards.en_de} today={today} />
        </div>
      </div>
      <button className="ghost small" onClick={() => setEditing(true)} title={t("vocab.edit")}>
        ✎
      </button>
      <button
        className="ghost small"
        disabled={pending}
        title={t("common.delete")}
        onClick={() => {
          if (confirm(t("vocab.confirmDelete", { word: word.german }))) start(() => removeWord(word.id));
        }}
      >
        ✕
      </button>
    </div>
  );
}

export default function WordList({ words, today }: { words: Word[]; today: string }) {
  const { t } = useT();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const matches = q
    ? words.filter((w) => [w.german, w.english, w.arabic, ...w.alternatives].some((x) => x.toLowerCase().includes(q)))
    : words;

  if (words.length === 0) return <p className="small muted">{t("vocab.empty")}</p>;
  return (
    <>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t("vocab.search")}
        aria-label={t("vocab.search")}
        style={{ width: "100%", marginBottom: 8 }}
      />
      {matches.slice(0, SHOWN).map((w) => (
        <WordRow key={w.id} word={w} today={today} />
      ))}
      {matches.length > SHOWN && <p className="small muted mt">{t("vocab.showing", { n: SHOWN, total: matches.length })}</p>}
    </>
  );
}
