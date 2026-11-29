"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Übersicht", en: "Dashboard" },
  { href: "/heute", label: "Heute", en: "Today" },
  { href: "/timer", label: "Timer", en: "Study timer" },
  { href: "/schreiben", label: "Schreiben", en: "Writing" },
  { href: "/aufgaben", label: "Aufgaben", en: "Tasks" },
  { href: "/einstellungen", label: "Einstellungen", en: "Settings" },
];

export default function Nav({ logoutButton }: { logoutButton?: React.ReactNode }) {
  const path = usePathname();
  return (
    <nav className="nav">
      <div className="brand">
        <span className="flag" aria-hidden>
          <span style={{ background: "#000" }} />
          <span style={{ background: "#dd0000" }} />
          <span style={{ background: "#ffce00" }} />
        </span>
        Deutsch Journey
      </div>
      {LINKS.map((l) => {
        const active = l.href === "/" ? path === "/" : path.startsWith(l.href);
        return (
          <Link key={l.href} href={l.href} className={active ? "active" : ""}>
            {l.label} <small>{l.en}</small>
          </Link>
        );
      })}
      <div className="spacer" />
      {logoutButton}
    </nav>
  );
}
