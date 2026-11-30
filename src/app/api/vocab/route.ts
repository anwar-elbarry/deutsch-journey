import { isAuthed } from "@/lib/auth";
import { getWords } from "@/lib/vocab";

function csvCell(v: string): string {
  return `"${v.replace(/"/g, '""')}"`;
}

// Anki-compatible CSV: German, English, Arabic, example sentence.
export async function GET() {
  if (!(await isAuthed())) return new Response("Unauthorized", { status: 401 });
  const rows = (await getWords())
    .reverse()
    .map((w) => [w.german, [w.english, ...w.alternatives].join(", "), w.arabic, w.example].map(csvCell).join(","));
  return new Response(rows.join("\n") + "\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="deutsch-journey-vocab.csv"',
    },
  });
}
