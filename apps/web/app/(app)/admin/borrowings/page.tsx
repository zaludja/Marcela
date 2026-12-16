import { borrowing, db, device, user } from "@pujcovna/db";
import { asc, desc, eq, inArray } from "drizzle-orm";
import Link from "next/link";
import RefreshButton from "@/components/RefreshButton";
import { requireAdmin } from "@/lib/auth";
import { BORROWING_STATUS, formatDate, todayInPrague } from "@/lib/format";
import { markReturned, pickUp } from "./actions";
import { isMessageCode, MESSAGES } from "./messages";

// Administrace výpůjček: potvrzení vyzvednutí a vrácení.
export default async function AdminBorrowingsPage({ searchParams }: PageProps<"/admin/borrowings">) {
  await requireAdmin();
  const today = todayInPrague();
  const { msg } = await searchParams;
  const message = isMessageCode(msg) ? MESSAGES[msg] : null;

  const columns = {
    id: borrowing.id,
    deviceId: device.id,
    deviceName: device.name,
    assetTag: device.assetTag,
    userName: user.name,
    startDate: borrowing.startDate,
    endDate: borrowing.endDate,
    status: borrowing.status,
  };

  // Rezervace a běžící výpůjčky všech zaměstnanců, od nejbližšího začátku.
  const current = await db
    .select(columns)
    .from(borrowing)
    .innerJoin(device, eq(borrowing.deviceId, device.id))
    .innerJoin(user, eq(borrowing.userId, user.id))
    .where(inArray(borrowing.status, ["reserved", "active"]))
    .orderBy(asc(borrowing.startDate));
  const reserved = current.filter((r) => r.status === "reserved");
  const active = current.filter((r) => r.status === "active");

  // Historie: posledních 20 vrácených nebo zrušených, od naposledy změněné.
  const history = await db
    .select(columns)
    .from(borrowing)
    .innerJoin(device, eq(borrowing.deviceId, device.id))
    .innerJoin(user, eq(borrowing.userId, user.id))
    .where(inArray(borrowing.status, ["returned", "cancelled"]))
    .orderBy(desc(borrowing.updatedAt))
    .limit(20);

  // Jedno tlačítko jako formulář: pošle číslo výpůjčky do server action.
  const actionButton = (action: (formData: FormData) => Promise<void>, id: number, label: string) => (
    <form action={action}>
      <input type="hidden" name="borrowingId" value={id} />
      <button type="submit" className="btn btn-sm btn-primary">{label}</button>
    </form>
  );

  const table = (items: typeof current, renderAction?: (r: (typeof current)[number]) => React.ReactNode) => (
    <div className="table-responsive">
      <table className="table align-middle text-nowrap mb-0">
        <thead className="thead-light">
          <tr>
            <th className="border-0">Zařízení</th>
            <th className="border-0">Zaměstnanec</th>
            <th className="border-0">Od</th>
            <th className="border-0">Do</th>
            <th className="border-0">Stav</th>
            {renderAction && <th className="border-0"><span className="visually-hidden">Akce</span></th>}
          </tr>
        </thead>
        <tbody>
          {items.map((r) => (
            <tr key={r.id}>
              <td>
                <Link href={`/devices/${r.deviceId}`}>{r.deviceName}</Link>
                <div className="small text-gray-600">{r.assetTag}</div>
              </td>
              <td>{r.userName}</td>
              <td>{formatDate(r.startDate)}</td>
              <td>{formatDate(r.endDate)}</td>
              <td>
                <span className={`badge text-bg-${BORROWING_STATUS[r.status].color}`}>
                  {BORROWING_STATUS[r.status].label}
                </span>
                {r.status === "active" && r.endDate < today && (
                  <span className="badge text-bg-danger ms-1">Po termínu</span>
                )}
              </td>
              {renderAction && <td className="text-end">{renderAction(r)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const card = (title: string, empty: string, content: React.ReactNode, count: number) => (
    <div className="card border-light shadow-sm mb-4">
      <div className="card-body">
        <h2 className="h5 mb-3">{title} <span className="text-gray-600 fw-normal">({count})</span></h2>
        {count === 0 ? <p className="text-gray-600 mb-0">{empty}</p> : content}
      </div>
    </div>
  );

  return (
    <>
      <div className="d-flex align-items-center justify-content-between py-4">
        <h1 className="h4 mb-0">Výpůjčky</h1>
        <RefreshButton />
      </div>

      {message && (
        <div className={`alert alert-${message.color}`} role={message.color === "danger" ? "alert" : "status"}>
          {message.text}
        </div>
      )}

      {card("K vyzvednutí", "Žádné rezervace nečekají na vyzvednutí.",
        table(reserved, (r) => actionButton(pickUp, r.id, "Vyzvednuto")), reserved.length)}
      {card("Půjčené", "Žádné zařízení není půjčené.",
        table(active, (r) => actionButton(markReturned, r.id, "Vráceno")), active.length)}
      {card("Historie", "Zatím žádné vrácené ani zrušené výpůjčky.", table(history), history.length)}
    </>
  );
}
