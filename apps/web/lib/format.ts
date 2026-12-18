import type { borrowing, device } from "@pujcovna/db";

type DeviceStatus = (typeof device.$inferSelect)["status"];
type BorrowingStatus = (typeof borrowing.$inferSelect)["status"];

// Český popisek a barva štítku (Bootstrap text-bg-…) pro stavy z databáze.
// Record hlídá, že každý stav má popisek: nový stav v databázi = chyba typu, dokud ho sem nedoplním.
export const DEVICE_STATUS: Record<DeviceStatus, { label: string; color: string }> = {
  available: { label: "Volné", color: "success" },
  borrowed: { label: "Půjčené", color: "info" },
  unavailable: { label: "Nedostupné", color: "gray-500" },
};

export const BORROWING_STATUS: Record<BorrowingStatus, { label: string; color: string }> = {
  reserved: { label: "Rezervace", color: "warning" },
  active: { label: "Vypůjčeno", color: "info" },
  returned: { label: "Vráceno", color: "success" },
  cancelled: { label: "Zrušeno", color: "gray-500" },
};

// Datum z databáze ("2026-12-15") česky: "15. 12. 2026". Počítám v UTC, aby se den neposunul kvůli časovému pásmu.
export const formatDate = (isoDate: string) =>
  new Intl.DateTimeFormat("cs-CZ", { timeZone: "UTC" }).format(new Date(`${isoDate}T00:00:00Z`));

// Dnešní datum v Česku jako "2026-12-15". Server (např. Vercel) běží v UTC, kolem půlnoci by jinak vyšel jiný den.
export const todayInPrague = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Prague" });
