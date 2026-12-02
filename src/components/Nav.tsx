"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { makeT, type MessageKey } from "@/lib/i18n";
import { LEARN_LINKS } from "@/lib/learn-links";
import LangSwitch from "./LangSwitch";
import { useT } from "./LangProvider";

const LINKS: { href: string; key: MessageKey }[] = [
  { href: "/", key: "nav.today" },
  { href: "/aufgaben", key: "nav.goals" },
  { href: "/lernen", key: "nav.learn" },
  { href: "/timer", key: "nav.timer" },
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
  // The learning tools sit under one "Lernen" entry; on their pages a second row links them.
  const tool = LEARN_LINKS.find((l) => path.startsWith(l.href));
  const inLearn = path.startsWith("/lernen") || !!tool;
  return (
    <>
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
          const active = l.href === "/" ? path === "/" : l.href === "/lernen" ? inLearn : path.startsWith(l.href);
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
    {inLearn && (
      <div className="subnav">
        {LEARN_LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={tool?.href === l.href ? "active" : ""}
            aria-current={tool?.href === l.href ? "page" : undefined}
          >
            {t(l.key)}
          </Link>
        ))}
      </div>
    )}
    </>
  );
}
