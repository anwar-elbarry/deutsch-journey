"use client";

import { createContext, useContext, useMemo } from "react";
import { makeT, type Lang, type T } from "@/lib/i18n";

const LangContext = createContext<Lang>("de");

export default function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

/** Translation function and current language, for client components. */
export function useT(): { t: T; lang: Lang } {
  const lang = useContext(LangContext);
  return useMemo(() => ({ t: makeT(lang), lang }), [lang]);
}
