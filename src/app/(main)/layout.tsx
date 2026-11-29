import Nav from "@/components/Nav";
import { authEnabled, requirePage } from "@/lib/auth";
import { getT } from "@/lib/lang";
import { logout } from "@/app/actions";

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  await requirePage();
  const { t } = getT();
  const logoutButton = authEnabled() ? (
    <form action={logout}>
      <button className="ghost small">{t("nav.logout")}</button>
    </form>
  ) : null;
  return (
    <div className="shell">
      <Nav logoutButton={logoutButton} />
      <main className="main">{children}</main>
    </div>
  );
}
