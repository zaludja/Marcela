// Seznam zařízení. Vzhled tabulky podle Volt Tables (Themesberg, MIT), viz docs/THIRD_PARTY_LICENSES.md.
import { db, device, deviceCategory } from "@pujcovna/db";
import { asc, eq } from "drizzle-orm";
import RefreshButton from "@/components/RefreshButton";
import { requireSession } from "@/lib/auth";

type DeviceStatus = (typeof device.$inferSelect)["status"];

// Český popisek a barva štítku pro každý stav zařízení.
const STATUS: Record<DeviceStatus, { label: string; color: string }> = {
  available: { label: "Volné", color: "success" },
  borrowed: { label: "Půjčené", color: "info" },
  unavailable: { label: "Nedostupné", color: "gray-500" },
};

export default async function DevicesPage() {
  await requireSession();

  // Jeden dotaz: zařízení spojená s kategorií. Interní poznámku (note) zaměstnancům neposílám.
  const devices = await db
    .select({
      id: device.id,
      category: deviceCategory.name,
      assetTag: device.assetTag,
      name: device.name,
      status: device.status,
    })
    .from(device)
    .innerJoin(deviceCategory, eq(device.categoryId, deviceCategory.id))
    .orderBy(asc(device.assetTag));

  return (
    <>
      <div className="d-flex align-items-center justify-content-between py-4">
        <h1 className="h4 mb-0">Zařízení</h1>
        <RefreshButton />
      </div>

      <div className="card border-light shadow-sm mb-4">
        <div className="table-responsive">
          <table className="table align-middle text-nowrap mb-0">
            <thead className="thead-light">
              <tr>
                <th className="border-0">Kategorie</th>
                <th className="border-0">Inv. č.</th>
                <th className="border-0">Název</th>
                <th className="border-0">Stav</th>
              </tr>
            </thead>
            <tbody>
              {devices.map((d) => (
                <tr key={d.id}>
                  <td>{d.category}</td>
                  <td className="fw-bold">{d.assetTag ?? "–"}</td>
                  <td>{d.name}</td>
                  <td>
                    <span className={`badge text-bg-${STATUS[d.status].color}`}>{STATUS[d.status].label}</span>
                  </td>
                </tr>
              ))}
              {devices.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center text-gray-600 py-4">Zatím tu nejsou žádná zařízení.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
