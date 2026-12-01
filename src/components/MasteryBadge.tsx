import type { T } from "@/lib/i18n";

/** Green "Mastered" from 80%, the best score while practising, "Not started" before the first test. */
export default function MasteryBadge({ best, t }: { best: number | undefined; t: T }) {
  if (best === undefined) return <span className="badge">{t("gram.notStarted")}</span>;
  if (best >= 80) return <span className="badge ok">✓ {t("gram.mastered")}</span>;
  return <span className="badge warn">{best} %</span>;
}
