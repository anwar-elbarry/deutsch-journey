"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { logSession } from "@/app/actions";
import { useT } from "./LangProvider";

type Mode = "stopwatch" | "pomodoro";
type Phase = "focus" | "break";

interface TimerState {
  category: string;
  mode: Mode;
  phase: Phase;
  startedAt: number | null; // ms timestamp while running
  accumulated: number; // ms counted before the current run
}

const FOCUS_MS = 25 * 60 * 1000;
const BREAK_MS = 5 * 60 * 1000;
const STORAGE_KEY = "dj-timer";

const initial: TimerState = { category: "nicos", mode: "pomodoro", phase: "focus", startedAt: null, accumulated: 0 };

function load(): TimerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...initial, ...JSON.parse(raw) } : initial;
  } catch {
    return initial;
  }
}

function save(s: TimerState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* storage unavailable: timer still works for this page view */
  }
}

function fmt(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function beep() {
  try {
    const ctx = new AudioContext();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g);
    g.connect(ctx.destination);
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.2, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
    o.start();
    o.stop(ctx.currentTime + 0.8);
  } catch {
    /* audio not available */
  }
}

export default function StudyTimer({ categories }: { categories: { key: string; label: string }[] }) {
  const [state, setState] = useState<TimerState>(initial);
  const [now, setNow] = useState(() => Date.now());
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const loaded = useRef(false);
  const { t } = useT();

  useEffect(() => {
    setState(load());
    loaded.current = true;
  }, []);

  const update = useCallback((next: TimerState) => {
    setState(next);
    save(next);
  }, []);

  const running = state.startedAt !== null;
  const elapsed = state.accumulated + (running ? now - (state.startedAt ?? now) : 0);
  const target = state.mode === "pomodoro" ? (state.phase === "focus" ? FOCUS_MS : BREAK_MS) : null;
  const display = target ? target - elapsed : elapsed;
  const label = categories.find((c) => c.key === state.category)?.label ?? state.category;

  const finishFocus = useCallback(
    (ms: number, s: TimerState) => {
      const minutes = Math.round(ms / 6000) / 10;
      if (minutes >= 1) {
        startTransition(() => logSession(s.category, minutes, s.mode === "pomodoro" ? "Pomodoro" : "Timer"));
        setMessage(t("timer.savedMsg", { minutes, label }));
      } else {
        setMessage(t("timer.tooShort"));
      }
    },
    [label, t],
  );

  // Tick + pomodoro phase changes.
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const nowMs = Date.now();
      setNow(nowMs);
      if (state.mode !== "pomodoro" || state.startedAt === null) return;
      const el = state.accumulated + (nowMs - state.startedAt);
      const limit = state.phase === "focus" ? FOCUS_MS : BREAK_MS;
      if (el >= limit) {
        beep();
        if (state.phase === "focus") {
          finishFocus(FOCUS_MS, state);
          update({ ...state, phase: "break", startedAt: nowMs, accumulated: 0 });
        } else {
          setMessage(t("timer.breakOver"));
          update({ ...state, phase: "focus", startedAt: null, accumulated: 0 });
        }
      }
    }, 500);
    return () => clearInterval(id);
  }, [running, state, update, finishFocus, t]);

  useEffect(() => {
    document.title = running
      ? `${fmt(display)} · ${state.phase === "break" ? t("timer.breakTitle") : label}`
      : "Deutsch Journey";
  }, [running, display, label, state.phase, t]);

  const startPause = () => {
    setMessage(null);
    const nowMs = Date.now();
    setNow(nowMs);
    if (running) update({ ...state, startedAt: null, accumulated: elapsed });
    else update({ ...state, startedAt: nowMs });
  };

  const stopAndSave = () => {
    if (state.phase === "focus") finishFocus(elapsed, state);
    update({ ...state, phase: "focus", startedAt: null, accumulated: 0 });
  };

  const reset = () => {
    setMessage(null);
    update({ ...state, phase: "focus", startedAt: null, accumulated: 0 });
  };

  const locked = running || state.accumulated > 0;

  return (
    <div className="card">
      <div className="row between">
        <h2>{state.phase === "break" ? t("timer.break") : `⏱ ${label}`}</h2>
        <div className="chips">
          {(["pomodoro", "stopwatch"] as Mode[]).map((m) => (
            <button
              key={m}
              className={`chip ${state.mode === m ? "on" : ""}`}
              disabled={locked}
              onClick={() => update({ ...state, mode: m, phase: "focus" })}
            >
              {m === "pomodoro" ? t("timer.pomodoro") : t("timer.stopwatch")}
            </button>
          ))}
        </div>
      </div>

      <div className="timer-display" aria-live="polite">
        {fmt(display)}
      </div>

      <div className="row" style={{ justifyContent: "center" }}>
        <button className="primary" onClick={startPause} style={{ minWidth: 110, justifyContent: "center" }}>
          {running ? t("timer.pause") : state.accumulated > 0 ? t("timer.resume") : t("timer.start")}
        </button>
        <button onClick={stopAndSave} disabled={!locked || pending || state.phase === "break"}>
          {t("timer.stopSave")}
        </button>
        <button className="ghost" onClick={reset} disabled={!locked}>
          {t("timer.reset")}
        </button>
      </div>
      {message && <p className="small muted mt" style={{ textAlign: "center" }}>{message}</p>}

      <div className="mt">
        <div className="small muted" style={{ marginBottom: 6 }}>
          {t("common.category")}
        </div>
        <div className="chips">
          {categories.map((c) => (
            <button
              key={c.key}
              className={`chip ${state.category === c.key ? "on" : ""}`}
              disabled={locked}
              onClick={() => update({ ...state, category: c.key })}
            >
              {c.label}
            </button>
          ))}
        </div>
        {locked && <p className="small muted mt">{t("timer.locked")}</p>}
      </div>
    </div>
  );
}
