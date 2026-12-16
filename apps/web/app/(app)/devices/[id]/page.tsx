import { borrowing, db, device, deviceCategory, user } from "@pujcovna/db";
import { and, asc, eq, gte, inArray } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { BORROWING_STATUS, DEVICE_STATUS, formatDate, todayInPrague } from "@/lib/format";
import ReserveForm from "./ReserveForm";

// Detail zařízení: informace, formulář rezervace a obsazené termíny.
export default async function DeviceDetailPage({ params }: PageProps<"/devices/[id]">) {
  const session = await requireSession();
  const isAdmin = session.user.role === "admin";

  // Id z adresy je text. Když to není kladné celé číslo, zařízení neexistuje (404).
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();

  const [item] = await db
    .select({
      name: device.name,
      category: deviceCategory.name,
      assetTag: device.assetTag,
      serialNumber: device.serialNumber,
      status: device.status,
      note: device.note,
    })
    .from(device)
    .innerJoin(deviceCategory, eq(device.categoryId, deviceCategory.id))
    .where(eq(device.id, id));
  if (!item) notFound();

  const today = todayInPrague();

  // Rezervace a běžící výpůjčky, které ještě neskončily, od nejbližší.
  const terms = await db
    .select({
      id: borrowing.id,
      startDate: borrowing.startDate,
      endDate: borrowing.endDate,
      status: borrowing.status,
      userName: user.name,
    })
    .from(borrowing)
    .innerJoin(user, eq(borrowing.userId, user.id))
    .where(
      and(
        eq(borrowing.deviceId, id),
        inArray(borrowing.status, ["reserved", "active"]),
        gte(borrowing.endDate, today),
      ),
    )
    .orderBy(asc(borrowing.startDate));

  return (
    <>
      <div className="py-4">
        <Link href="/devices" className="small">
          <i className="bi bi-chevron-left me-1" aria-hidden="true" />
          Zpět na seznam
        </Link>
        <h1 className="h4 mt-2 mb-0">{item.name}</h1>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-lg-5 d-flex flex-column gap-4">
          <div className="card border-light shadow-sm">
            <div className="card-body">
              <h2 className="h5 mb-3">Informace</h2>
              <dl className="row mb-0">
                <dt className="col-5">Kategorie</dt>
                <dd className="col-7">{item.category}</dd>
                <dt className="col-5">Inv. č.</dt>
                <dd className="col-7">{item.assetTag ?? "–"}</dd>
                <dt className="col-5">Sériové číslo</dt>
                <dd className="col-7">{item.serialNumber ?? "–"}</dd>
                <dt className="col-5">Stav</dt>
                <dd className="col-7">
                  <span className={`badge text-bg-${DEVICE_STATUS[item.status].color}`}>
                    {DEVICE_STATUS[item.status].label}
                  </span>
                </dd>
                {/* Interní poznámku vidí jen admin. Serverová komponenta ji jinak vůbec nevykreslí ani nepošle. */}
                {isAdmin && (
                  <>
                    <dt className="col-5">Poznámka</dt>
                    <dd className="col-7 mb-0">{item.note ?? "–"}</dd>
                  </>
                )}
              </dl>
            </div>
          </div>

          <div className="card border-light shadow-sm">
            <div className="card-body">
              <h2 className="h5 mb-3">Rezervovat</h2>
              {item.status === "unavailable" ? (
                <p className="text-gray-600 mb-0">Zařízení je teď nedostupné, nejde rezervovat.</p>
              ) : (
                <ReserveForm deviceId={id} today={today} />
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card border-light shadow-sm h-100">
            <div className="card-body">
              <h2 className="h5 mb-3">Obsazené termíny</h2>
              {terms.length === 0 ? (
                <p className="text-gray-600 mb-0">Zařízení zatím nikdo nemá půjčené ani rezervované.</p>
              ) : (
                <div className="table-responsive">
                  <table className="table align-middle text-nowrap mb-0">
                    <thead className="thead-light">
                      <tr>
                        <th className="border-0">Od</th>
                        <th className="border-0">Do</th>
                        <th className="border-0">Typ</th>
                        {isAdmin && <th className="border-0">Zaměstnanec</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {terms.map((t) => (
                        <tr key={t.id}>
                          <td>{formatDate(t.startDate)}</td>
                          <td>{formatDate(t.endDate)}</td>
                          <td>
                            <span className={`badge text-bg-${BORROWING_STATUS[t.status].color}`}>
                              {BORROWING_STATUS[t.status].label}
                            </span>
                          </td>
                          {isAdmin && <td>{t.userName}</td>}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
