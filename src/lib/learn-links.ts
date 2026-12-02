import type { MessageKey } from "./i18n";

/** The learning tools: one "Lernen" entry in the menu, with these pages under it. */
export const LEARN_LINKS: { href: string; key: MessageKey; icon: string }[] = [
  { href: "/vokabeln", key: "nav.vocab", icon: "🗂️" },
  { href: "/grammatik", key: "nav.grammar", icon: "📐" },
  { href: "/schreiben", key: "nav.writing", icon: "✍️" },
  { href: "/uebungen", key: "nav.drills", icon: "🎯" },
  { href: "/basics", key: "nav.basics", icon: "🧩" },
  { href: "/gegenteile", key: "nav.opposites", icon: "↔️" },
];
