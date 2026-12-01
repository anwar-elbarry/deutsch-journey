"use client";

import { useEffect, useState } from "react";
import { canSpeak, speak } from "@/lib/speech";
import { useT } from "./LangProvider";

/** 🔊 button that reads a German text aloud. Hidden when the browser has no speech support. */
export default function SpeakButton({ text, className = "" }: { text: string; className?: string }) {
  const { t } = useT();
  const [ok, setOk] = useState(false);
  useEffect(() => setOk(canSpeak()), []);
  if (!ok) return null;
  return (
    <button
      type="button"
      className={`ghost speak ${className}`.trim()}
      title={t("vocab.listen")}
      aria-label={`${t("vocab.listen")}: ${text}`}
      onClick={(e) => {
        e.stopPropagation();
        speak(text);
      }}
    >
      🔊
    </button>
  );
}
