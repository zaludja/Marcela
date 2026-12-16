"use server";

import { borrowing, db, device } from "@pujcovna/db";
import { isOverlapError } from "@pujcovna/shared";
import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { todayInPrague } from "@/lib/format";
import type { MessageCode } from "./messages";

// Číslo výpůjčky z formuláře. Nesmyslná hodnota = 0, takový řádek neexistuje.
const borrowingIdOf = (formData: FormData) => {
  const id = Number(formData.get("borrowingId"));
  return Number.isInteger(id) && id > 0 ? id : 0;
};

// Po akci zpátky na seznam s kódem hlášky.
const back = (code: MessageCode) => redirect(`/admin/borrowings?msg=${code}`);

// Vyzvednuto: rezervace → výpůjčka od dneška, zařízení → půjčené. Obojí v jedné transakci.
export async function pickUp(formData: FormData) {
  await requireAdmin();
  const id = borrowingIdOf(formData);
  const today = todayInPrague();

  let result: MessageCode;
  try {
    result = await db.transaction(async (tx): Promise<MessageCode> => {
      // FOR UPDATE zamkne řádky do konce transakce, takže je mezitím nezmění jiný admin.
      const [b] = await tx
        .select({ deviceId: borrowing.deviceId, endDate: borrowing.endDate, status: borrowing.status })
        .from(borrowing).where(eq(borrowing.id, id)).for("update");
      if (!b || b.status !== "reserved") return "not-reserved";
      if (b.endDate < today) return "expired";

      const [d] = await tx.select({ status: device.status }).from(device).where(eq(device.id, b.deviceId)).for("update");
      if (d?.status !== "available") return "device-busy";

      // Výpůjčka platí od vyzvednutí (dnes) do konce, který si zaměstnanec zvolil.
      await tx.update(borrowing).set({ status: "active", startDate: today }).where(eq(borrowing.id, id));
      await tx.update(device).set({ status: "borrowed" }).where(eq(device.id, b.deviceId));
      return "picked-up";
    });
  } catch (error) {
    // Posunutý začátek se může překrývat s jinou rezervací, to odmítne databáze (borrowing_no_overlap).
    if (!isOverlapError(error)) throw error;
    result = "overlap";
  }
  back(result);
}

// Vráceno: výpůjčka → vráceno (kdy a kdo potvrdil), zařízení → volné. Obojí v jedné transakci.
export async function markReturned(formData: FormData) {
  const session = await requireAdmin();
  const id = borrowingIdOf(formData);

  const result = await db.transaction(async (tx): Promise<MessageCode> => {
    const [b] = await tx
      .select({ deviceId: borrowing.deviceId, status: borrowing.status })
      .from(borrowing).where(eq(borrowing.id, id)).for("update");
    if (!b || b.status !== "active") return "not-active";

    await tx
      .update(borrowing)
      .set({ status: "returned", returnedAt: new Date(), confirmedBy: session.user.id })
      .where(eq(borrowing.id, id));
    // Jen z „půjčené“ na „volné“: nedostupné zařízení (oprava) nechám, jak je.
    await tx
      .update(device)
      .set({ status: "available" })
      .where(and(eq(device.id, b.deviceId), eq(device.status, "borrowed")));
    return "returned";
  });
  back(result);
}
