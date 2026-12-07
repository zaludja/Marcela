import { requireAdmin } from "@/lib/auth";

// Všechny stránky pod /admin jsou jen pro admina. Kontrola běží na serveru, skrytí menu samo nic nechrání.
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  await requireAdmin();
  return children;
}
