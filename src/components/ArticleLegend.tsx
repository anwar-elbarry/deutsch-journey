import type { T } from "@/lib/i18n";

/** Explains the article colours: der · die · das · Plural. */
export default function ArticleLegend({ t }: { t: T }) {
  return (
    <div className="row small art-legend" aria-label={t("art.legend")}>
      <span className="muted">{t("art.legend")}:</span>
      <span className="art art-der">der</span>
      <span className="art art-die">die</span>
      <span className="art art-das">das</span>
      <span className="art art-pl">Plural</span>
    </div>
  );
}
