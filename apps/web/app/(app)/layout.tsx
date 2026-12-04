import Sidebar from "@/components/Sidebar";

// Rozložení stránek aplikace: vlevo menu, vpravo obsah. Přihlášení bude mimo tuhle složku, tedy bez menu.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Sidebar />
      <main className="content">{children}</main>
    </>
  );
}
