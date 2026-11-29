import Link from "next/link";
import { requirePage } from "@/lib/auth";
import { addDays, daysBetween, formatDate, formatMinutes, today, weekday } from "@/lib/dates";
import {
  currentPhase,
  getBlocks,
  getDayChecks,
  getPhases,
  getSettings,
  minutesByCategory,
  minutesByDay,
  nextCheckpoint,
  nicosStats,
  num,
  openTasksDueSoon,
  streak,
  totalGermanMinutes,
} from "@/lib/queries";
import { STUDY_CATEGORIES } from "@/lib/seed";
import LessonButtons from "@/components/LessonButtons";

const catLabel = (k: string) => STUDY_CATEGORIES.find((c) => c.key === k)?.label ?? k;

function Countdown({ label, date }: { label: string; date: string }) {
  const days = daysBetween(today(), date);
  return (
    <div className="card">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{days >= 0 ? days : "✓"}</div>
      <div className="stat-sub">{days >= 0 ? `Tage · ${formatDate(date)}` : `seit ${formatDate(date)}`}</div>
    </div>
  );
}

export default async function Dashboard() {
  await requirePage();
  const settings = getSettings();
  const d0 = today();
  const goal = num(settings, "daily_goal_minutes", 300);
  const streakMin = num(settings, "streak_min_minutes", 60);

  const todayMin = minutesByDay(d0, d0, true).get(d0) ?? 0;
  const weekStart = addDays(d0, -6);
  const week = minutesByDay(weekStart, d0, true);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const weekMax = Math.max(goal, ...weekDays.map((d) => week.get(d) ?? 0));
  const weekTotal = weekDays.reduce((s, d) => s + (week.get(d) ?? 0), 0);
  const weekCats = minutesByCategory(weekStart, d0);
  const nicos = nicosStats(settings);
  const phases = getPhases();
  const phase = currentPhase(phases);
  const checkpoint = nextCheckpoint();
  const dueSoon = openTasksDueSoon(14);
  const blocks = getBlocks();
  const checks = getDayChecks(d0);
  const s = streak(streakMin);
  const totalHours = totalGermanMinutes() / 60;

  const paceBadge =
    nicos.daysAheadOfTarget === null ? (
      <span className="badge">noch keine Daten</span>
    ) : nicos.daysAheadOfTarget >= 0 ? (
      <span className="badge ok">{nicos.daysAheadOfTarget} Tage voraus</span>
    ) : (
      <span className="badge bad">{-nicos.daysAheadOfTarget} Tage hinterher</span>
    );

  return (
    <>
      <div className="page-head">
        <h1>Hallo! 👋</h1>
        <p>
          {weekday(d0)}, {formatDate(d0)} · {phase ? phase.name : "Plan"}
        </p>
      </div>

      <div className="grid grid-4">
        <Countdown label="B1-Prüfung" date={settings.b1_exam_date} />
        <Countdown label="B2-Prüfung" date={settings.b2_exam_date} />
        <Countdown label="Ausbildung" date={settings.ausbildung_start} />
        <div className="card">
          <div className="stat-label">Streak 🔥</div>
          <div className="stat-value">{s}</div>
          <div className="stat-sub">
            Tage mit ≥ {streakMin} min · {totalHours.toFixed(0)} h gesamt
          </div>
        </div>
      </div>

      <div className="grid grid-2 mt">
        <div className="card">
          <div className="row between">
            <h2>Heute (today)</h2>
            <Link href="/timer" className="btn">
              ⏱ Timer
            </Link>
          </div>
          <div className="stat-value">
            {formatMinutes(todayMin)} <span className="muted small">/ {formatMinutes(goal)}</span>
          </div>
          <div className={`bar ${todayMin >= goal ? "ok" : ""} mt`}>
            <span style={{ width: `${Math.min(100, (todayMin / goal) * 100)}%` }} />
          </div>
          <p className="small muted mt">
            Tagesplan: {checks.size} / {blocks.length} Blöcke erledigt ·{" "}
            <Link href="/heute">öffnen →</Link>
          </p>
        </div>

        <div className="card">
          <div className="row between">
            <h2>Nicos Weg</h2>
            {paceBadge}
          </div>
          <div className="stat-value">
            {nicos.done} <span className="muted small">/ {nicos.total} Lektionen</span>
          </div>
          <div className="bar gold mt">
            <span style={{ width: `${Math.min(100, (nicos.done / nicos.total) * 100)}%` }} />
          </div>
          <p className="small muted mt">
            Tempo: {nicos.pacePerDay.toFixed(1)}/Tag · nötig: {nicos.neededPerDay.toFixed(1)}/Tag bis{" "}
            {formatDate(nicos.targetDate)}
            {nicos.projectedFinish && <> · Prognose: fertig am {formatDate(nicos.projectedFinish)}</>}
          </p>
          <LessonButtons todayCount={nicos.todayCount} />
        </div>
      </div>

      <div className="grid grid-2 mt">
        <div className="card">
          <div className="row between">
            <h2>Letzte 7 Tage (German)</h2>
            <span className="muted small">{formatMinutes(weekTotal)}</span>
          </div>
          <div className="week">
            {weekDays.map((d) => {
              const m = week.get(d) ?? 0;
              return (
                <div className="col" key={d}>
                  <span className="val">{m ? Math.round(m) : ""}</span>
                  <div
                    className={`colbar ${m >= goal ? "goal" : ""}`}
                    style={{ height: `${(m / weekMax) * 100}%` }}
                    title={`${d}: ${formatMinutes(m)}`}
                  />
                  <span className="lbl">{weekday(d)}</span>
                </div>
              );
            })}
          </div>
          {weekCats.length > 0 && (
            <div className="stack mt">
              {weekCats.map((c) => (
                <div key={c.category} className="row between small">
                  <span>{catLabel(c.category)}</span>
                  <span className="muted">{formatMinutes(c.m)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2>Nächste Schritte (next steps)</h2>
          {checkpoint && (
            <div className="stack" style={{ marginBottom: 12 }}>
              <div className="small muted">Nächster Checkpoint</div>
              <div className="row between">
                <strong>✅ {checkpoint.title}</strong>
                {checkpoint.due_date && <span className="badge gold">{formatDate(checkpoint.due_date)}</span>}
              </div>
            </div>
          )}
          {phase && (
            <div style={{ marginBottom: 12 }}>
              <div className="row between small">
                <span>{phase.name}</span>
                <span className="muted">
                  {phase.done}/{phase.total}
                </span>
              </div>
              <div className="bar ok">
                <span style={{ width: `${phase.total ? (phase.done / phase.total) * 100 : 0}%` }} />
              </div>
            </div>
          )}
          <div className="small muted">Fällig in 14 Tagen (due soon)</div>
          {dueSoon.length === 0 ? (
            <p className="small muted">Nichts fällig. 🎉</p>
          ) : (
            dueSoon.map((t) => (
              <div key={t.id} className="row between small" style={{ padding: "4px 0" }}>
                <span>{t.title}</span>
                {t.due_date && (
                  <span className={`badge ${t.due_date < d0 ? "bad" : ""}`}>{formatDate(t.due_date)}</span>
                )}
              </div>
            ))
          )}
          <p className="small mt">
            <Link href="/aufgaben">Alle Aufgaben →</Link>
          </p>
        </div>
      </div>
    </>
  );
}
