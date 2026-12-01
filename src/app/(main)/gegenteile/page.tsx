import { requirePage } from "@/lib/auth";
import { getT } from "@/lib/lang";
import Opposites from "@/components/Opposites";

export default async function OppositesPage() {
  await requirePage();
  const { t } = await getT();
  return (
    <>
      <div className="page-head">
        <h1>{t("nav.opposites")}</h1>
        <p>{t("opp.subtitle")}</p>
      </div>
      <Opposites />
    </>
  );
}
