import Nav from "@/components/Nav";
import { authEnabled, requirePage } from "@/lib/auth";
import { logout } from "@/app/actions";

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  await requirePage();
  const logoutButton = authEnabled() ? (
    <form action={logout}>
      <button className="ghost small">Abmelden (log out)</button>
    </form>
  ) : null;
  return (
    <div className="shell">
      <Nav logoutButton={logoutButton} />
      <main className="main">{children}</main>
    </div>
  );
}
