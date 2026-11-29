import { isAuthed } from "@/lib/auth";
import { getVocab } from "@/lib/queries";

function csvCell(v: string): string {
  return `"${v.replace(/"/g, '""')}"`;
}

// Anki-compatible CSV: front (German), back (meaning).
export async function GET() {
  if (!(await isAuthed())) return new Response("Unauthorized", { status: 401 });
  const rows = getVocab().map((w) => `${csvCell(w.german)},${csvCell(w.meaning)}`);
  return new Response(rows.join("\n") + "\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="deutsch-journey-vocab.csv"',
    },
  });
}
