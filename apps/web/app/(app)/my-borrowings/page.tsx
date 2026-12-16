import { borrowing, db, device } from "@pujcovna/db";
import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import RefreshButton from "@/components/RefreshButton";
import { requireSession } from "@/lib/auth";
import { BORROWING_STATUS, formatDate, todayInPrague } from "@/lib/format";
import CancelButton from "./CancelButton";

// Moje výpůjčky: rezervace a výpůjčky přihlášeného zaměstnance.
export default async function MyBorrowingsPage() {
  const session = await requireSession();
  const today = todayInPrague();

  // Jeden dotaz na všechny moje výpůjčky i se zařízením. Rozdělím je až tady.
  const rows = await db
    .select({
      id: borrowing.id,
      deviceId: device.id,
      deviceName: device.name,
      assetTag: device.assetTag,
      startDate: borrowing.startDate,
      endDate: borrowing.endDate,
      status: borrowing.status,
    })
    .from(borrowing)
    .innerJoin(device, eq(borrowing.deviceId, device.id))
    .where(eq(borrowing.userId, session.user.id))
    .orderBy(asc(borrowing.startDate));

  // Aktuální = rezervace a běžící výpůjčky (od nejbližší). Historie = vrácené a zrušené (od nejnovější).
  const current = rows.filter((r) => r.status === "reserved" || r.status === "active");
  const history = rows.filter((r) => r.status === "returned" || r.status === "cancelled").reverse();

  const table = (items: typeof rows, withActions: boolean) => (
    <div className="table-responsive">
      <table className="table align-middle text-nowrap mb-0">
        <thead className="thead-light">
          <tr>
            <th className="border-0">Zařízení</th>
            <th className="border-0">Od</th>
            <th className="border-0">Do</th>
            <th className="border-0">Stav</th>
            {withActions && <th className="border-0"><span className="visually-hidden">Akce</span></th>}
          </tr>
        </thead>
        <tbody>
          {items.map((r) => (
            <tr key={r.id}>
              <td>
                <Link href={`/devices/${r.deviceId}`}>{r.deviceName}</Link>
                <div className="small text-gray-600">{r.assetTag}</div>
              </td>
              <td>{formatDate(r.startDate)}</td>
              <td>{formatDate(r.endDate)}</td>
              <td>
                <span className={`badge text-bg-${BORROWING_STATUS[r.status].color}`}>
                  {BORROWING_STATUS[r.status].label}
                </span>
                {/* Výpůjčka, které už uplynul konec a admin ještě nepotvrdil vrácení. */}
                {r.status === "active" && r.endDate < today && (
                  <span className="badge text-bg-danger ms-1">Po termínu</span>
                )}
              </td>
              {withActions && (
                <td className="text-end">{r.status === "reserved" && <CancelButton borrowingId={r.id} />}</td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <>
      <div className="d-flex align-items-center justify-content-between py-4">
        <h1 className="h4 mb-0">Moje výpůjčky</h1>
        <RefreshButton />
      </div>

      <div className="card border-light shadow-sm mb-4">
        <div className="card-body">
          <h2 className="h5 mb-3">Aktuální</h2>
          {current.length === 0 ? (
            <p className="text-gray-600 mb-0">
              Nemáte žádnou rezervaci ani výpůjčku. Zařízení si můžete rezervovat v <Link href="/devices">seznamu zařízení</Link>.
            </p>
          ) : (
            table(current, true)
          )}
        </div>
      </div>

      <div className="card border-light shadow-sm mb-4">
        <div className="card-body">
          <h2 className="h5 mb-3">Historie</h2>
          {history.length === 0 ? (
            <p className="text-gray-600 mb-0">Zatím žádné vrácené ani zrušené výpůjčky.</p>
          ) : (
            table(history, false)
          )}
        </div>
      </div>
    </>
  );
}
