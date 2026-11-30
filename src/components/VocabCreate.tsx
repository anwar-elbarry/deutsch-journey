"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import {
  addWordManual,
  generateVocab,
  saveCards,
  type ActionState,
  type GenerateState,
  type PreviewCard,
} from "@/app/learning-actions";
import type { MessageKey } from "@/lib/i18n";
import { useT } from "./LangProvider";

type Tab = "topic" | "words" | "texts" | "manual";
const TABS: { value: Tab; key: MessageKey }[] = [
  { value: "topic", key: "vocab.tabTopic" },
  { value: "words", key: "vocab.tabWords" },
  { value: "texts", key: "vocab.tabTexts" },
  { value: "manual", key: "vocab.tabManual" },
];
const FOCUS: { value: string; key: MessageKey }[] = [
  { value: "all", key: "vocab.focusAll" },
  { value: "nouns", key: "vocab.focusNouns" },
  { value: "verbs", key: "vocab.focusVerbs" },
  { value: "adjectives", key: "vocab.focusAdjectives" },
  { value: "phrases", key: "vocab.focusPhrases" },
];

interface Row extends PreviewCard {
  selected: boolean;
}

export default function VocabCreate({ hasKey }: { hasKey: boolean }) {
  const { t } = useT();
  const [tab, setTab] = useState<Tab>("topic");
  const [generated, generate, generating] = useActionState<GenerateState, FormData>(generateVocab, {});
  const [manual, addManual, addingManual] = useActionState<ActionState, FormData>(addWordManual, {});
  const [rows, setRows] = useState<Row[]>([]);
  const [source, setSource] = useState<Tab>("topic");
  const [saved, setSaved] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();

  // A new batch from the AI replaces the preview. Words already in the list start unticked.
  useEffect(() => {
    if (generated.cards) {
      setRows(generated.cards.map((c) => ({ ...c, selected: !c.exists })));
      setSaved(null);
    }
  }, [generated.batch, generated.cards]);

  const update = (i: number, patch: Partial<Row>) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const selected = rows.filter((r) => r.selected && r.german.trim() && r.english.trim());

  const save = () =>
    startSaving(async () => {
      const result = await saveCards(
        selected.map(({ german, english, alternatives, arabic, plural, example }) => ({
          german,
          english,
          alternatives,
          arabic,
          plural,
          example,
        })),
        source,
      );
      setRows([]);
      setSaved(
        t("vocab.savedCount", { added: result.added }) +
          (result.skipped > 0 ? ` ${t("vocab.skippedCount", { skipped: result.skipped })}` : ""),
      );
    });

  return (
    <div className="card">
      <h2>{t("vocab.create")}</h2>
      <div className="chips" style={{ marginBottom: 12 }}>
        {TABS.map((x) => (
          <button key={x.value} className={`chip ${tab === x.value ? "on" : ""}`} onClick={() => setTab(x.value)}>
            {t(x.key)}
          </button>
        ))}
      </div>

      {tab === "manual" ? (
        <form action={addManual} className="stack">
          <div className="form-grid">
            <label>
              {t("vocab.german")}
              <input name="german" lang="de" required placeholder={t("vocab.germanExample")} autoComplete="off" />
            </label>
            <label>
              {t("vocab.english")}
              <input name="english" required placeholder="socket" autoComplete="off" />
            </label>
            <label>
              {t("vocab.arabic")}
              <input name="arabic" lang="ar" dir="rtl" placeholder="مقبس" autoComplete="off" />
            </label>
            <label>
              {t("vocab.alternatives")}
              <input name="alternatives" placeholder="power outlet, plug socket" autoComplete="off" />
            </label>
          </div>
          {manual.error && <div className="error-box small">{manual.error}</div>}
          {manual.message && <div className="ok-box small">{manual.message}</div>}
          <div>
            <button className="primary" disabled={addingManual}>
              {t("common.add")}
            </button>
          </div>
        </form>
      ) : (
        <form action={generate} className="stack" onSubmit={() => setSource(tab)}>
          <input type="hidden" name="source" value={tab} />
          {tab === "topic" && (
            <label>
              {t("vocab.topicLabel")}
              <input name="input" required placeholder={t("vocab.topicExample")} autoComplete="off" />
            </label>
          )}
          {tab === "words" && (
            <label>
              {t("vocab.wordsLabel")}
              <textarea name="input" required rows={6} style={{ minHeight: 120 }} placeholder={"Steckdose\nscrewdriver\nverlegen\nكهرباء"} />
              <span className="small">{t("vocab.wordsHint")}</span>
            </label>
          )}
          {tab === "texts" && <p className="small muted">{t("vocab.textsHint")}</p>}
          {tab !== "words" && (
            <div className="form-grid">
              <label>
                {t("vocab.count")}
                <select name="count" defaultValue="10">
                  {[5, 10, 15, 20].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <label>
                {t("vocab.focus")}
                <select name="focus" defaultValue="all">
                  {FOCUS.map((f) => (
                    <option key={f.value} value={f.value}>
                      {t(f.key)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
          {!hasKey && <div className="error-box small">{t("vocab.needKey")}</div>}
          {generated.error && <div className="error-box small">{generated.error}</div>}
          <div>
            <button className="primary" disabled={generating || !hasKey}>
              {generating ? t("vocab.generating") : t("vocab.generate")}
            </button>
          </div>
        </form>
      )}

      {saved && <div className="ok-box small mt">{saved}</div>}

      {rows.length > 0 && (
        <div className="mt">
          <h3>{t("vocab.preview")}</h3>
          <p className="small muted">{t("vocab.previewHint")}</p>
          <div className="preview-list">
            {rows.map((r, i) => (
              <div key={i} className={`preview-row ${r.selected ? "" : "off"}`}>
                <input
                  type="checkbox"
                  checked={r.selected}
                  onChange={(e) => update(i, { selected: e.target.checked })}
                  aria-label={r.german}
                />
                <div className="preview-fields">
                  <input value={r.german} lang="de" onChange={(e) => update(i, { german: e.target.value })} aria-label={t("vocab.german")} />
                  <input value={r.english} onChange={(e) => update(i, { english: e.target.value })} aria-label={t("vocab.english")} />
                  <input
                    value={r.arabic}
                    lang="ar"
                    dir="rtl"
                    onChange={(e) => update(i, { arabic: e.target.value })}
                    aria-label={t("vocab.arabic")}
                  />
                  <div className="small muted preview-extra">
                    {r.exists && <span className="badge warn">{t("vocab.already")}</span>} {r.plural && <span lang="de">{r.plural} · </span>}
                    {r.alternatives.length > 0 && <span>{r.alternatives.join(", ")} · </span>}
                    <span lang="de">{r.example}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="row mt">
            <button className="primary" disabled={saving || selected.length === 0} onClick={save}>
              {t("vocab.saveSelected", { n: selected.length })}
            </button>
            <button className="ghost" disabled={saving} onClick={() => setRows([])}>
              {t("vocab.discard")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
