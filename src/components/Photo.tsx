"use client";

import { useState } from "react";

/**
 * A photo from Wikimedia for a word card. Falls back to the emoji when the image can't be loaded
 * (offline, or the file was renamed on Wikimedia), so a card never shows a broken picture.
 */
export default function Photo({ src, alt, emoji }: { src?: string; alt: string; emoji: string }) {
  const [failed, setFailed] = useState(false);
  // Wikimedia answers "too many requests" when many pictures load at once: try twice more, a few seconds apart.
  const [attempt, setAttempt] = useState(0);
  if (!src || failed) {
    return (
      <span className="noun-emoji" aria-hidden>
        {emoji}
      </span>
    );
  }
  return (
    // Plain <img>: the files are already small thumbnails, and Vercel's image optimisation has a monthly quota.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={attempt}
      src={attempt ? `${src}${src.includes("?") ? "&" : "?"}retry=${attempt}` : src}
      alt={alt}
      className="noun-photo"
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => {
        if (attempt < 2) setTimeout(() => setAttempt(attempt + 1), 3000 + attempt * 4000);
        else setFailed(true);
      }}
    />
  );
}
