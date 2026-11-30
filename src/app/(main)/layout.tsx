import Nav from "@/components/Nav";
import Toaster from "@/components/Toaster";
import { authEnabled, requirePage } from "@/lib/auth";
import { getT } from "@/lib/lang";
import { logout } from "@/app/actions";

// AI requests can take a while with large models. 300 s is the limit on Vercel's Hobby plan (fluid compute).
export const maxDuration = 300;

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  await requirePage();
  const { t } = await getT();
  const logoutButton = authEnabled() ? (
    <form action={logout}>
      <button className="ghost small">{t("nav.logout")}</button>
    </form>
  ) : null;
  return (
    <div className="shell">
      <Nav logoutButton={logoutButton} />
      <main className="main">{children}</main>
      <Toaster />
    </div>
  );
}
