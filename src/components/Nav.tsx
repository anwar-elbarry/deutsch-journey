"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { makeT, type MessageKey } from "@/lib/i18n";
import LangSwitch from "./LangSwitch";
import { useT } from "./LangProvider";

const LINKS: { href: string; key: MessageKey }[] = [
  { href: "/", key: "nav.dashboard" },
  { href: "/heute", key: "nav.today" },
  { href: "/timer", key: "nav.timer" },
  { href: "/schreiben", key: "nav.writing" },
  { href: "/vokabeln", key: "nav.vocab" },
  { href: "/grammatik", key: "nav.grammar" },
  { href: "/gegenteile", key: "nav.opposites" },
  { href: "/basics", key: "nav.basics" },
  { href: "/uebungen", key: "nav.drills" },
  { href: "/aufgaben", key: "nav.tasks" },
  { href: "/rueckblick", key: "nav.review" },
  { href: "/einstellungen", key: "nav.settings" },
];

export default function Nav({
  logoutButton,
}: {
  logoutButton?: React.ReactNode;
}) {
  const path = usePathname();
  const { t, lang } = useT();
  // Hovering a link shows the word in the other language.
  const other = makeT(lang === "de" ? "en" : "de");
  return (
    <nav className="nav">
      {/* Only the links scroll sideways on phones; the language switch and logout stay in view. */}
      <div className="nav-links">
        <div className="brand">
          <span className="flag" aria-hidden>
            <span style={{ background: "#000" }} />
            <span style={{ background: "#dd0000" }} />
            <span style={{ background: "#ffce00" }} />
          </span>
          <span className="brand-name">Deutsch Journey</span>
        </div>
        {LINKS.map((l) => {
          const active =
            l.href === "/" ? path === "/" : path.startsWith(l.href);
          const label = t(l.key);
          const hint = other(l.key);
          return (
            <Link
              key={l.href}
              href={l.href}
              className={active ? "active" : ""}
              title={hint !== label ? hint : undefined}
              aria-current={active ? "page" : undefined}
            >
              {label}
            </Link>
          );
        })}
      </div>
      <LangSwitch />
      {logoutButton}
    </nav>
  );
}
