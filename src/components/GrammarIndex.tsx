"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LEVELS, TOPICS, type Level, type Topic } from "@/lib/content/grammar";
import type { MessageKey } from "@/lib/i18n";
import { useT } from "./LangProvider";
import MasteryBadge from "./MasteryBadge";

export interface RuleCard {
  id: string;
  title: string;
  titleEn: string;
  level: Level;
  topic: Topic;
  best?: number;
  mistakes: number;
}

const VIEW_STORAGE = "dj-grammar-view";

/** Rule cards grouped by level (A1 … B2) or by topic, with each rule's mastery. */
export default function GrammarIndex({ rules }: { rules: RuleCard[] }) {
  const { t } = useT();
  const [view, setView] = useState<"level" | "topic">("level");
  useEffect(() => {
    try {
      if (localStorage.getItem(VIEW_STORAGE) === "topic") setView("topic");
    } catch {
      /* storage unavailable */
    }
  }, []);
  const choose = (v: "level" | "topic") => {
    setView(v);
    try {
      localStorage.setItem(VIEW_STORAGE, v);
    } catch {
      /* not saved */
    }
  };

  const groups: { key: string; title: string; rules: RuleCard[] }[] =
    view === "level"
      ? LEVELS.map((l) => ({ key: l, title: l, rules: rules.filter((r) => r.level === l) }))
      : TOPICS.map((tp) => ({ key: tp, title: t(`gram.topic.${tp}` as MessageKey), rules: rules.filter((r) => r.topic === tp) }));

  return (
    <div className="stack" style={{ gap: 28 }}>
      <div className="chips">
        <button className={`chip ${view === "level" ? "on" : ""}`} onClick={() => choose("level")}>
          {t("gram.byLevel")}
        </button>
        <button className={`chip ${view === "topic" ? "on" : ""}`} onClick={() => choose("topic")}>
          {t("gram.byTopic")}
        </button>
      </div>
      {groups
        .filter((g) => g.rules.length > 0)
        .map((g) => (
          <section key={g.key}>
            <h2>{g.title}</h2>
            <div className="rule-grid">
              {g.rules.map((r) => (
                <Link key={r.id} href={`/grammatik/${r.id}`} className={`card rule-card ${r.best !== undefined && r.best >= 80 ? "mastered" : ""}`}>
                  <div className="row between">
                    <span className="badge gold">{r.level}</span>
                    <MasteryBadge best={r.best} t={t} />
                  </div>
                  <strong lang="de">{r.title}</strong>
                  <span className="small muted">{r.titleEn}</span>
                  <div className={`bar ${r.best !== undefined && r.best >= 80 ? "ok" : ""}`}>
                    <span style={{ width: `${r.best ?? 0}%` }} />
                  </div>
                  {r.mistakes > 0 && <span className="small bad-text">{t("gram.mistakesCount", { n: r.mistakes })}</span>}
                </Link>
              ))}
            </div>
          </section>
        ))}
    </div>
  );
}
