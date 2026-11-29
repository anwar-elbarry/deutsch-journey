import Link from "next/link";
import { requirePage } from "@/lib/auth";
import { hasApiKey } from "@/lib/claude";
import { getSettings, getWriting, getWritings, mistakeStats, mistakesFor, vocabCount } from "@/lib/queries";
import WritingForm from "@/components/WritingForm";

const TOPICS = [
  "Stell dich vor: Name, Alter, Stadt, Familie.",
  "Was machst du an einem normalen Tag?",
  "Warum lernst du Deutsch?",
  "Beschreib deine Wohnung oder dein Zimmer.",
  "Was hast du am Wochenende gemacht? (Perfekt)",
  "Dein Lieblingsessen: Wie kocht man es?",
  "Schreib eine E-Mail an einen Freund: Einladung zum Geburtstag.",
  "Was ist dein Traumberuf und warum?",
  "Warum möchtest du Elektroniker werden?",
  "Beschreib deine Stadt in Marokko.",
  "Schreib eine kurze Bewerbung für ein Praktikum.",
  "Vor- und Nachteile von Social Media.",
  "Was planst du für das nächste Jahr? (Futur)",
  "Erzähl von einer Reise, die du gemacht hast.",
];

export default async function WritingPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  await requirePage();
  const { id } = await searchParams;
  const settings = getSettings();
  const writings = getWritings(15);
  const selected = id ? getWriting(Number(id)) : undefined;
  const mistakes = selected ? mistakesFor(selected.id) : [];
  const stats = mistakeStats(30);
  const statMax = Math.max(1, ...stats.map((s) => s.n));
  const topic = TOPICS[new Date().getDate() % TOPICS.length];

  return (
    <>
      <div className="page-head">
        <h1>Schreiben</h1>
        <p>
          Write 5–10 sentences every day. Claude corrects them, explains your mistakes in{" "}
          {settings.explanation_language || "English"} and tracks which errors you make most.
        </p>
      </div>

      {!hasApiKey() && (
        <div className="error-box" style={{ marginBottom: 16 }}>
          No API key configured. Add <code>ANTHROPIC_API_KEY</code> to your <code>.env</code> file and restart the app to
          enable corrections.
        </div>
      )}

      <div className="grid grid-2">
        <div className="stack">
          <div className="card">
            <h2>Neuer Text</h2>
            <WritingForm suggestedTopic={topic} topics={TOPICS} />
          </div>

          {selected && (
            <div className="card">
              <div className="row between">
                <h2>Korrektur</h2>
                <span className="badge gold">≈ {selected.cefr}</span>
              </div>
              <p>{selected.summary}</p>
              {selected.topic && <p className="small muted">Thema: {selected.topic}</p>}
              <h3 className="mt">Dein Text</h3>
              <div className="diff-box">{selected.original}</div>
              <h3 className="mt">Korrigiert</h3>
              <div className="diff-box">{selected.corrected}</div>
              {selected.better_version && selected.better_version !== selected.corrected && (
                <>
                  <h3 className="mt">Natürlicher (more natural)</h3>
                  <div className="diff-box">{selected.better_version}</div>
                </>
              )}
              <h3 className="mt">Fehler ({mistakes.length})</h3>
              {mistakes.length === 0 ? (
                <p className="small">Keine Fehler. Super! 🎉</p>
              ) : (
                mistakes.map((m) => (
                  <div key={m.id} className="mistake">
                    <div className="row">
                      <span className="wrong">{m.original}</span> → <span className="right">{m.correction}</span>
                      <span className="badge">{m.category}</span>
                    </div>
                    <div className="small muted">{m.explanation}</div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div className="stack">
          <div className="card">
            <h2>Deine häufigsten Fehler (30 Tage)</h2>
            {stats.length === 0 ? (
              <p className="small muted">No data yet. Your top mistake types will appear here.</p>
            ) : (
              <div className="stack">
                {stats.map((s) => (
                  <div key={s.category}>
                    <div className="row between small">
                      <span>{s.category}</span>
                      <span className="muted">{s.n}</span>
                    </div>
                    <div className="bar">
                      <span style={{ width: `${(s.n / statMax) * 100}%` }} />
                    </div>
                  </div>
                ))}
                <p className="small muted">Focus your grammar time this week on the top one.</p>
              </div>
            )}
          </div>

          <div className="card">
            <div className="row between">
              <h2>Wortschatz (vocabulary)</h2>
              <span className="muted small">{vocabCount()} Wörter</span>
            </div>
            <p className="small muted">New words from your corrections, ready to import into Anki (File → Import).</p>
            <a className="btn" href="/api/vocab" download>
              ⬇ Anki-CSV herunterladen
            </a>
          </div>

          <div className="card">
            <h2>Verlauf (history)</h2>
            {writings.length === 0 ? (
              <p className="small muted">Noch keine Texte.</p>
            ) : (
              writings.map((w) => (
                <Link
                  key={w.id}
                  href={`/schreiben?id=${w.id}`}
                  className="row between small"
                  style={{ padding: "6px 0", textDecoration: "none", fontWeight: selected?.id === w.id ? 700 : 400 }}
                >
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "70%" }}>
                    {w.original.slice(0, 60)}
                  </span>
                  <span className="muted">
                    {w.created_at.slice(0, 10)} · {w.cefr}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}
