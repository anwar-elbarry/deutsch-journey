"use client";

import { useTransition } from "react";
import { setLanguage } from "@/app/actions";
import type { Lang } from "@/lib/i18n";
import { useT } from "./LangProvider";

/** DE | EN switch in the menu: changes the app language in one click. */
export default function LangSwitch() {
  const { t, lang } = useT();
  const [pending, start] = useTransition();
  const choose = (l: Lang) => {
    if (l !== lang) start(() => setLanguage(l));
  };
  return (
    <div className="lang-switch" role="group" aria-label={t("nav.language")} title={t("nav.language")}>
      {(["de", "en"] as const).map((l) => (
        <button key={l} className={l === lang ? "on" : ""} aria-pressed={l === lang} disabled={pending} onClick={() => choose(l)}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
