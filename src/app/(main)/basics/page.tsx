import { requirePage } from "@/lib/auth";
import { getT } from "@/lib/lang";
import ArticleLegend from "@/components/ArticleLegend";
import Basics from "@/components/Basics";

export default async function BasicsPage() {
  await requirePage();
  const { t } = await getT();
  return (
    <>
      <div className="page-head">
        <h1>{t("nav.basics")}</h1>
        <p>{t("bas.subtitle")}</p>
        <ArticleLegend t={t} />
      </div>
      <Basics />
    </>
  );
}
