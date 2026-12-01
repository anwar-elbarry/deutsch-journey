"use client";

import { ArrowLeft, ArrowRight, ArrowUp, CornerUpRight, Footprints, Undo2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  BODY,
  CLOTHES,
  COLORS,
  DAYS,
  DIRECTIONS,
  FOOD,
  HOME,
  JOBS,
  MONTHS,
  NUMBERS,
  PLACES,
  readsTime,
  SEASONS,
  timeReadings,
  W_QUESTIONS,
  WEATHER,
  type Noun,
} from "@/lib/content/basics";
import type { MessageKey } from "@/lib/i18n";
import { speak } from "@/lib/speech";
import DeWord from "./DeWord";
import { useT } from "./LangProvider";
import SpeakButton from "./SpeakButton";

const SECTIONS: { id: string; key: MessageKey }[] = [
  { id: "farben", key: "bas.colors" },
  { id: "w-fragen", key: "bas.wq" },
  { id: "zahlen", key: "bas.numbers" },
  { id: "uhrzeit", key: "bas.time" },
  { id: "tage", key: "bas.days" },
  { id: "wohnung", key: "bas.home" },
  { id: "essen", key: "bas.food" },
  { id: "koerper", key: "bas.body" },
  { id: "kleidung", key: "bas.clothes" },
  { id: "stadt", key: "bas.city" },
  { id: "berufe", key: "bas.jobs" },
  { id: "wetter", key: "bas.weather" },
];

/** "viertel nach drei" → "Viertel nach drei" (but "dreiviertel" stays as it is). */
const nice = (reading: string) => reading.replace(/\bviertel/g, "Viertel");

function NounGrid({ items }: { items: Noun[] }) {
  const { t } = useT();
  return (
    <div className="noun-grid">
      {items.map((item) => (
        <button key={item.de} className="noun-card" onClick={() => speak(item.de)} title={item.en}>
          <span className="noun-emoji" aria-hidden>
            {item.emoji}
          </span>
          <DeWord text={item.de} plural={item.pluralOnly} />
          <span className="small muted">
            {item.en}
            {item.pluralOnly ? ` · ${t("bas.onlyPlural")}` : ""}
          </span>
          {item.plural && <DeWord text={item.plural} plural className="small" />}
        </button>
      ))}
    </div>
  );
}

function Clock({ h, m }: { h: number; m: number }) {
  const minuteAngle = m * 6;
  const hourAngle = (h % 12) * 30 + m * 0.5;
  return (
    <svg viewBox="0 0 200 200" className="clock" role="img" aria-label="Uhr">
      <circle cx="100" cy="100" r="92" className="clock-face" />
      {Array.from({ length: 60 }, (_, i) => {
        const big = i % 5 === 0;
        const a = (i * 6 * Math.PI) / 180;
        const r1 = big ? 76 : 82;
        return (
          <line
            key={i}
            x1={100 + r1 * Math.sin(a)}
            y1={100 - r1 * Math.cos(a)}
            x2={100 + 86 * Math.sin(a)}
            y2={100 - 86 * Math.cos(a)}
            className={big ? "tick big" : "tick"}
          />
        );
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const a = ((i + 1) * 30 * Math.PI) / 180;
        return (
          <text key={i} x={100 + 62 * Math.sin(a)} y={100 - 62 * Math.cos(a) + 5} textAnchor="middle" className="clock-num">
            {i + 1}
          </text>
        );
      })}
      <line x1="100" y1="100" x2="100" y2="52" className="hand hour" transform={`rotate(${hourAngle} 100 100)`} />
      <line x1="100" y1="100" x2="100" y2="28" className="hand minute" transform={`rotate(${minuteAngle} 100 100)`} />
      <circle cx="100" cy="100" r="5" className="clock-center" />
    </svg>
  );
}

function ClockTrainer() {
  const { t } = useT();
  const [time, setTime] = useState<{ h: number; m: number } | null>(null);
  const [typed, setTyped] = useState("");
  const [verdict, setVerdict] = useState<boolean | null>(null);
  const [shown, setShown] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const fresh = () => {
    setTime({ h: 1 + Math.floor(Math.random() * 12), m: 5 * Math.floor(Math.random() * 12) });
    setTyped("");
    setVerdict(null);
    setShown(false);
    inputRef.current?.focus();
  };
  // Random only in the browser, so the server and the client render the same page.
  useEffect(fresh, []);
  if (!time) return null;
  const readings = timeReadings(time.h, time.m).map(nice);
  const digital = `${time.h}:${String(time.m).padStart(2, "0")}`;

  return (
    <div className="clock-trainer">
      <Clock h={time.h} m={time.m} />
      <div className="stack">
        <p className="small muted">{t("bas.timeHint")}</p>
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            if (typed.trim()) setVerdict(readsTime(time.h, time.m, typed));
          }}
        >
          <input
            ref={inputRef}
            value={typed}
            onChange={(e) => {
              setTyped(e.target.value);
              setVerdict(null);
            }}
            placeholder="z. B. Viertel nach drei"
            lang="de"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            style={{ maxWidth: 260 }}
          />
          <button className="primary" disabled={!typed.trim()}>
            {t("gram.check")}
          </button>
        </form>
        {verdict !== null && (
          <div className={verdict ? "ok-box small" : "error-box small"}>
            {verdict ? t("gram.right") : t("gram.wrong")}{" "}
            {!verdict && <strong lang="de">{readings[0]}</strong>}
          </div>
        )}
        {(shown || verdict !== null) && (
          <div className="small">
            <span lang="de">
              <strong>{readings[0]}</strong> <SpeakButton text={`Es ist ${readings[0]}.`} />
            </span>{" "}
            <span className="muted">
              ({digital} / {time.h + 12}:{String(time.m).padStart(2, "0")})
            </span>
            {readings.length > 1 && (
              <div className="muted" lang="de">
                {t("bas.timeAlso")} {readings.slice(1).join(" · ")}
              </div>
            )}
          </div>
        )}
        <div className="row">
          {!shown && verdict === null && (
            <button className="ghost" onClick={() => setShown(true)}>
              {t("bas.timeShow")}
            </button>
          )}
          <button onClick={fresh}>{t("bas.timeNew")}</button>
        </div>
      </div>
    </div>
  );
}

function BodyMap() {
  const { t } = useT();
  const [active, setActive] = useState<number | null>(null);
  const part = active !== null ? BODY[active] : null;
  return (
    <div className="body-map">
      <svg viewBox="0 0 240 420" className="body-svg" role="img" aria-label={t("bas.body")}>
        {/* a simple figure, drawn with lines and shapes */}
        <path d="M86 46 Q120 2 154 46" className="body-hair" />
        <circle cx="120" cy="55" r="34" className="body-shape" />
        <ellipse cx="86" cy="56" rx="5" ry="9" className="body-shape" />
        <ellipse cx="154" cy="56" rx="5" ry="9" className="body-shape" />
        <circle cx="108" cy="47" r="3" className="body-line-fill" />
        <circle cx="132" cy="47" r="3" className="body-line-fill" />
        <path d="M120 50 L116 62 L122 62" className="body-line" />
        <path d="M109 72 Q120 80 131 72" className="body-line" />
        <rect x="111" y="88" width="18" height="18" className="body-shape" />
        <path d="M72 112 Q120 100 168 112 L156 240 L84 240 Z" className="body-shape" />
        <path d="M74 116 L48 250" className="body-limb" />
        <path d="M166 116 L190 244" className="body-limb" />
        <circle cx="46" cy="262" r="11" className="body-shape" />
        <circle cx="191" cy="255" r="11" className="body-shape" />
        <path d="M100 240 L94 390" className="body-limb" />
        <path d="M140 240 L146 390" className="body-limb" />
        <ellipse cx="88" cy="400" rx="16" ry="8" className="body-shape" />
        <ellipse cx="152" cy="400" rx="16" ry="8" className="body-shape" />
        {BODY.map((b, i) => (
          <g
            key={b.de}
            className={`hotspot ${active === i ? "on" : ""}`}
            tabIndex={0}
            role="button"
            aria-label={`${b.de} (${b.en})`}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onClick={() => {
              setActive(i);
              speak(b.de);
            }}
          >
            <circle cx={b.x} cy={b.y} r="11" className="hotspot-hit" />
            <circle cx={b.x} cy={b.y} r="6" className="hotspot-dot" />
          </g>
        ))}
      </svg>
      <div className="stack" style={{ gap: 8 }}>
        <p className="small muted">{t("bas.bodyHint")}</p>
        <div className="body-label" aria-live="polite">
          {part ? (
            <>
              <DeWord text={part.de} className="big-word" /> <SpeakButton text={part.de} />
              <div className="small muted">
                {part.en}
                {part.plural && (
                  <>
                    {" · "}
                    <DeWord text={part.plural} plural />
                  </>
                )}
              </div>
            </>
          ) : (
            <span className="muted">…</span>
          )}
        </div>
        <div className="body-list">
          {BODY.map((b, i) => (
            <button
              key={b.de}
              className={`chip ${active === i ? "on" : ""}`}
              onMouseEnter={() => setActive(i)}
              onClick={() => {
                setActive(i);
                speak(b.de);
              }}
            >
              <DeWord text={b.de} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const SIGN_ICONS = { left: ArrowLeft, right: ArrowRight, straight: ArrowUp, back: Undo2, corner: CornerUpRight, cross: Footprints };

export default function Basics() {
  const { t } = useT();
  return (
    <div className="stack" style={{ gap: 28 }}>
      <nav className="chips basics-nav" aria-label="Basics">
        {SECTIONS.map((s) => (
          <a key={s.id} href={`#${s.id}`} className="chip">
            {t(s.key)}
          </a>
        ))}
      </nav>

      <section id="farben" className="card">
        <h2>{t("bas.colors")}</h2>
        <div className="color-grid">
          {COLORS.map((c) => (
            <button key={c.de} className="color-card" onClick={() => speak(c.de)}>
              <span className="swatch" style={{ background: c.hex }} aria-hidden />
              <span lang="de">
                <strong>{c.de}</strong>
              </span>
              <span className="small muted">{c.en}</span>
            </button>
          ))}
        </div>
      </section>

      <section id="w-fragen" className="card">
        <h2>{t("bas.wq")}</h2>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>{t("bas.word")}</th>
                <th>{t("bas.example")}</th>
                <th>{t("bas.answer")}</th>
              </tr>
            </thead>
            <tbody>
              {W_QUESTIONS.map((q) => (
                <tr key={q.w}>
                  <td>
                    <strong lang="de">{q.w}</strong>
                    <div className="small muted">{q.en}</div>
                  </td>
                  <td lang="de">
                    {q.example} <SpeakButton text={q.example} />
                  </td>
                  <td lang="de" className="muted">
                    {q.answer}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="zahlen" className="card">
        <h2>{t("bas.numbers")}</h2>
        <div className="number-grid">
          {NUMBERS.map(([num, word]) => (
            <button key={num} className="number-card" onClick={() => speak(word)}>
              <strong>{num}</strong>
              <span className="small" lang="de">
                {word}
              </span>
            </button>
          ))}
        </div>
        <p className="small muted mt">{t("bas.numbersTip")}</p>
      </section>

      <section id="uhrzeit" className="card">
        <h2>{t("bas.time")}</h2>
        <ClockTrainer />
      </section>

      <section id="tage" className="card">
        <h2>{t("bas.days")}</h2>
        <p className="small muted">{t("bas.allDer")}</p>
        <div className="chips mt">
          {DAYS.map((d) => (
            <button key={d} className="chip" onClick={() => speak(d)}>
              <DeWord text={d} />
            </button>
          ))}
        </div>
        <div className="chips mt">
          {MONTHS.map((d) => (
            <button key={d} className="chip" onClick={() => speak(d)}>
              <DeWord text={d} />
            </button>
          ))}
        </div>
        <div className="mt">
          <NounGrid items={SEASONS} />
        </div>
      </section>

      <section id="wohnung" className="card">
        <h2>{t("bas.home")}</h2>
        <NounGrid items={HOME} />
      </section>

      <section id="essen" className="card">
        <h2>{t("bas.food")}</h2>
        <NounGrid items={FOOD} />
      </section>

      <section id="koerper" className="card">
        <h2>{t("bas.body")}</h2>
        <BodyMap />
      </section>

      <section id="kleidung" className="card">
        <h2>{t("bas.clothes")}</h2>
        <NounGrid items={CLOTHES} />
      </section>

      <section id="stadt" className="card">
        <h2>{t("bas.city")}</h2>
        <NounGrid items={PLACES} />
        <div className="sign-grid mt">
          {DIRECTIONS.map((d) => {
            const Icon = d.sign === "light" ? null : SIGN_ICONS[d.sign];
            return (
              <button key={d.de} className="sign-card" onClick={() => speak(d.sentence)}>
                <span className="road-sign" aria-hidden>
                  {Icon ? <Icon size={30} strokeWidth={2.6} /> : <span style={{ fontSize: 24 }}>🚦</span>}
                </span>
                <strong lang="de">{d.de}</strong>
                <span className="small muted">{d.en}</span>
                <span className="small" lang="de">
                  {d.sentence}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section id="berufe" className="card">
        <h2>{t("bas.jobs")}</h2>
        <p className="small muted">{t("bas.jobsHint")}</p>
        <div className="noun-grid mt">
          {JOBS.map((j) => (
            <button key={j.m} className="noun-card" onClick={() => speak(`${j.m}, ${j.f}`)}>
              <span className="noun-emoji" aria-hidden>
                {j.emoji}
              </span>
              <DeWord text={j.m} />
              <DeWord text={j.f} />
              <span className="small muted">{j.en}</span>
            </button>
          ))}
        </div>
      </section>

      <section id="wetter" className="card">
        <h2>{t("bas.weather")}</h2>
        <p lang="de">
          <strong>Wie ist das Wetter heute?</strong> <SpeakButton text="Wie ist das Wetter heute?" />
        </p>
        <div className="noun-grid">
          {WEATHER.map((w) => (
            <button key={w.de} className="noun-card" onClick={() => speak(w.de)}>
              <span className="noun-emoji" aria-hidden>
                {w.emoji}
              </span>
              <strong lang="de">{w.de}</strong>
              <span className="small muted">{w.en}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
