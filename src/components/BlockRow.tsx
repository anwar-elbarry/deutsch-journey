"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { deleteBlock, logBlockTime, updateBlock } from "@/app/actions";
import { formatDate, formatMinutes } from "@/lib/dates";
import { activityLabel } from "@/lib/i18n";
import type { Block } from "@/lib/queries";
import { useT } from "./LangProvider";
import { blockDetail } from "@/lib/plan-text";
import ScheduleFields, { weekdayNames } from "./ScheduleFields";

interface Props {
  block: Block;
  /** Minutes already logged today for this block. */
  logged: number;
  /** Minutes from the timer or the vocabulary trainer that count for this block. */
  fromTimer: number;
  /** The tool for this block, e.g. the vocabulary trainer. */
  link?: { href: string; label: string };
  date: string;
  categories: { key: string; label: string }[];
}

export default function BlockRow({ block, logged, fromTimer, date, categories, link }: Props) {
  const { t, lang } = useT();
  const [pending, start] = useTransition();
  const [value, setValue] = useState(logged > 0 ? String(Math.round(logged)) : "");
  const [editing, setEditing] = useState(false);
  const name = activityLabel(lang, block.activity);
  const total = logged + fromTimer;
  const done = total > 0;
  const suggested = block.suggested_minutes;

  // Keep the field in step with what is saved (after a save, or when the day changes).
  useEffect(() => setValue(logged > 0 ? String(Math.round(logged)) : ""), [logged]);

  const save = (minutes: number) => start(() => logBlockTime(block.id, date, minutes));
  const typed = value.trim() === "" ? 0 : Number(value);
  const valid = Number.isFinite(typed) && typed >= 0 && typed <= 600;
  const changed = valid && Math.round(typed) !== Math.round(logged);
  const pct = Math.min(100, (total / suggested) * 100);

  if (editing) {
    return (
      <div className="block editing">
        <form
          className="form-grid"
          action={(form) =>
            start(async () => {
              await updateBlock(block.id, form);
              setEditing(false);
            })
          }
        >
          <label>
            {t("today.activity")}
            <input name="activity" required defaultValue={block.activity} />
          </label>
          <label>
            {t("today.minutesLabel")}
            <input name="minutes" type="number" min={5} max={600} step={5} required defaultValue={suggested} />
          </label>
          <label>
            {t("common.category")}
            <select name="category" defaultValue={block.category}>
              {categories.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("today.detail")}
            <input name="detail" defaultValue={block.detail} />
          </label>
          <ScheduleFields days={block.days} from={block.active_from} until={block.active_until} />
          <div className="row">
            <button className="primary" disabled={pending}>
              {t("common.save")}
            </button>
            <button type="button" className="ghost" onClick={() => setEditing(false)}>
              {t("vocab.cancel")}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className={`block ${done ? "done" : ""}`}>
      <span className={`check ${done ? "on" : ""}`} aria-hidden>
        {done ? "✓" : ""}
      </span>
      <div className="body">
        <div className="block-head">
          <strong>{name}</strong>
          <span className="block-tools">
            <button className="ghost small" onClick={() => setEditing(true)} title={t("today.editBlock")}>
              ✎
            </button>
            <button
              className="ghost small"
              title={t("today.deleteBlock")}
              onClick={() => {
                if (confirm(t("today.confirmDeleteBlock", { name }))) start(() => deleteBlock(block.id));
              }}
            >
              ✕
            </button>
          </span>
        </div>
        {block.detail && <div className="small muted">{blockDetail(lang, block.detail)}</div>}
        {link && (
          <Link href={link.href} className="small block-link">
            → {link.label}
          </Link>
        )}
        <div className="suggested">
          {t("today.suggested", { time: formatMinutes(suggested) })}
          {block.days !== "1234567" && (
            <span className="muted"> · {[...block.days].map((d) => weekdayNames(lang)[Number(d) - 1]).join(" ")}</span>
          )}
          {block.active_until && (
            <span className="muted"> · {t("today.untilDate", { date: formatDate(block.active_until, lang) })}</span>
          )}
        </div>

        <form
          className="log-row"
          onSubmit={(e) => {
            e.preventDefault();
            if (valid && changed) save(typed);
          }}
        >
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={600}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="–"
            aria-label={`${name}: ${t("today.spent")}`}
            className="minutes-input"
          />
          <span className="small muted">min</span>
          <button className="small" disabled={pending || !changed}>
            {t("common.save")}
          </button>
          {!done && (
            <button type="button" className="ghost small-link" disabled={pending} onClick={() => save(suggested)}>
              {t("today.useSuggested")}
            </button>
          )}
          {done && (
            <span className={`small ${total >= suggested ? "logged-ok" : "muted"}`}>
              {t("today.loggedMin", { time: formatMinutes(total), suggested: formatMinutes(suggested) })}
            </span>
          )}
        </form>
        {fromTimer > 0 && (
          <div className="small muted">{t("today.fromTimer", { time: formatMinutes(fromTimer) })}</div>
        )}
        {done && (
          <div className={`bar ${total >= suggested ? "ok" : ""}`} style={{ marginTop: 8 }}>
            <span style={{ width: `${pct}%` }} />
          </div>
        )}
      </div>
    </div>
  );
}
