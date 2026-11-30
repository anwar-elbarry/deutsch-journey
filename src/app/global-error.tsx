"use client";

// Shown when even the main layout fails, which usually means the database can't be reached.
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", maxWidth: 560, margin: "15vh auto", padding: "0 16px", lineHeight: 1.5 }}>
        <h1 style={{ fontSize: 22 }}>The app couldn’t load</h1>
        <p>
          A server error occurred. If you just deployed, open <a href="/api/health">/api/health</a>: it checks the
          database connection and says what to fix.
        </p>
        {error.digest && <p style={{ color: "#888", fontSize: 13 }}>Error {error.digest}</p>}
        <button onClick={reset} style={{ padding: "8px 14px", cursor: "pointer" }}>
          Try again
        </button>
      </body>
    </html>
  );
}
