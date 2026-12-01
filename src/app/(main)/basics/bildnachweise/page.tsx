import Link from "next/link";
import { requirePage } from "@/lib/auth";
import { IMAGES } from "@/lib/content/images";
import { getT } from "@/lib/lang";

/** Authors and licences of the photos on the Basics page, as the Creative Commons licences require. */
export default async function PhotoCreditsPage() {
  await requirePage();
  const { t } = await getT();
  const entries = Object.entries(IMAGES);
  return (
    <>
      <div className="page-head">
        <p className="small">
          <Link href="/basics">← {t("nav.basics")}</Link>
        </p>
        <h1>{t("bas.credits")}</h1>
        <p>{t("bas.creditsText")}</p>
      </div>
      <div className="card">
        <div className="table-scroll">
          <table>
            <tbody>
              {entries.map(([word, im]) => (
                <tr key={word}>
                  <td lang="de">{word}</td>
                  <td>
                    <a href={im.page} target="_blank" rel="noreferrer">
                      {im.file.replace(/_/g, " ")}
                    </a>
                  </td>
                  <td className="muted">{im.author || "–"}</td>
                  <td className="muted" style={{ whiteSpace: "nowrap" }}>
                    {im.license}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
