import "server-only";
import { makeT, toLang, type Lang, type T } from "./i18n";
import { getSettings } from "./queries";

/** The interface language chosen in the settings (German by default). */
export function getLang(): Lang {
  return toLang(getSettings().ui_language);
}

export function getT(): { t: T; lang: Lang } {
  const lang = getLang();
  return { t: makeT(lang), lang };
}
