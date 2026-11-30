import "server-only";
import { makeT, toLang, type Lang, type T } from "./i18n";
import { getSettings } from "./queries";

/** The interface language chosen in the settings (German by default). */
export async function getLang(): Promise<Lang> {
  return toLang((await getSettings()).ui_language);
}

export async function getT(): Promise<{ t: T; lang: Lang }> {
  const lang = await getLang();
  return { t: makeT(lang), lang };
}
