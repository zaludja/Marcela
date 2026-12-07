import Sidebar from "@/components/Sidebar";
import { requireSession } from "@/lib/auth";

// Rozložení stránek aplikace: vlevo menu, vpravo obsah. Bez přihlášení se sem nikdo nedostane.
export default async function AppLayout({ children }: LayoutProps<"/">) {
  const session = await requireSession();

  return (
    <>
      <Sidebar userName={session.user.name} isAdmin={session.user.role === "admin"} />
      <main className="content">{children}</main>
    </>
  );
}
