"use client";

import { useState, useTransition } from "react";
import { clearGrammarMistake } from "@/app/grammar-actions";
import { questionKey, questionText, rightAnswer, type GrammarRule } from "@/lib/content/grammar";
import type { MessageKey } from "@/lib/i18n";
import GrammarQuiz from "./GrammarQuiz";
import { useT } from "./LangProvider";
import MasteryBadge from "./MasteryBadge";
import SpeakButton from "./SpeakButton";

interface Props {
  rule: GrammarRule;
  best?: number;
  attempts: { score: number; total: number; created_at: string }[];
  mistakes: { question_key: string; given: string; wrong_count: number }[];
  canExplain?: boolean;
}

const TABS: { key: "sheet" | "test" | "mastery"; label: MessageKey }[] = [
  { key: "sheet", label: "gram.tabSheet" },
  { key: "test", label: "gram.tabTest" },
  { key: "mastery", label: "gram.tabMastery" },
];

/** One grammar rule: cheat sheet, 10-question test, and mastery (scores + this rule's mistakes). */
export default function RuleTabs({ rule, best, attempts, mistakes, canExplain = false }: Props) {
  const { t } = useT();
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("sheet");
  const [pending, start] = useTransition();

  return (
    <div className="card">
      <div className="tabs" role="tablist">
        {TABS.map((x) => (
          <button
            key={x.key}
            role="tab"
            aria-selected={tab === x.key}
            className={`tab ${tab === x.key ? "on" : ""}`}
            onClick={() => setTab(x.key)}
          >
            {t(x.label)}
            {x.key === "mastery" && mistakes.length > 0 && <span className="tab-count">{mistakes.length}</span>}
          </button>
        ))}
      </div>

      {tab === "sheet" && (
        <div className="stack mt">
          <ul className="rule-summary">
            {rule.summary.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <div className="table-scroll">
            <table className="rule-table" lang="de">
              <thead>
                <tr>
                  {rule.table.head.map((h, i) => (
                    <th key={i}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rule.table.rows.map((row, i) => (
                  <tr key={i}>
                    {row.map((cell, j) => (
                      <td key={j} className={j === 0 ? "muted" : ""}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <h3>{t("gram.examples")}</h3>
            {rule.examples.map((ex) => (
              <div key={ex.de} className="example">
                <div lang="de">
                  {ex.de} <SpeakButton text={ex.de} />
                </div>
                <div className="small muted">{ex.en}</div>
              </div>
            ))}
          </div>
          <div>
            <button className="primary" onClick={() => setTab("test")}>
              {t("gram.tabTest")} →
            </button>
          </div>
        </div>
      )}

      {tab === "test" && (
        <div className="mt">
          <GrammarQuiz
            items={rule.questions.map((q) => ({ ruleId: rule.id, ruleTitle: rule.title, q }))}
            testOf={rule.id}
            canExplain={canExplain}
            startLabel={t("gram.start")}
          />
        </div>
      )}

      {tab === "mastery" && (
        <div className="stack mt">
          <div className="row between">
            <span>{best !== undefined ? t("gram.best", { n: best }) : t("gram.noAttempts")}</span>
            <MasteryBadge best={best} t={t} />
          </div>
          <div className={`bar ${best !== undefined && best >= 80 ? "ok" : ""}`}>
            <span style={{ width: `${best ?? 0}%` }} />
          </div>
          {attempts.length > 0 && (
            <div>
              <h3>{t("gram.attempts")}</h3>
              <div className="row small">
                {attempts.map((a, i) => {
                  const pct = Math.round((a.score / a.total) * 100);
                  return (
                    <span key={i} className={`badge ${pct >= 80 ? "ok" : ""}`} title={a.created_at}>
                      {a.score}/{a.total}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
          <div>
            <h3>{t("gram.ruleMistakes")}</h3>
            {mistakes.length === 0 ? (
              <p className="small muted">{t("gram.mistakesEmpty")}</p>
            ) : (
              mistakes.map((m) => {
                const q = rule.questions.find((x) => questionKey(rule.id, x.id) === m.question_key);
                if (!q) return null;
                return (
                  <div key={m.question_key} className="mistake">
                    <div className="row between">
                      <span className="small" lang="de">
                        {questionText(q)}
                      </span>
                      <button className="ghost small" disabled={pending} onClick={() => start(() => clearGrammarMistake(m.question_key))}>
                        {t("gram.remove")}
                      </button>
                    </div>
                    <div className="row small" lang="de">
                      <span className="wrong">{m.given || "–"}</span> → <span className="right">{rightAnswer(q)}</span>
                      <span className="muted">· {t("gram.timesWrong", { n: m.wrong_count })}</span>
                    </div>
                    <div className="small muted">{q.why}</div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
