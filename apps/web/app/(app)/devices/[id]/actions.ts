"use server";

import { borrowing, db, device } from "@pujcovna/db";
import { createBorrowingSchema, isOverlapError } from "@pujcovna/shared";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { todayInPrague } from "@/lib/format";

// Komu má zaměstnanec napsat kvůli vyzvednutí. Jedno místo, kdyby se to měnilo.
const PICKUP_MESSAGE = "Rezervace je uložená. Kvůli vyzvednutí zařízení napište Jakubu Žaludovi.";

export type ReserveState = {
  message?: string;
  error?: string;
  fieldErrors?: { startDate?: string; endDate?: string };
  // Zadaná data vracím zpátky, aby je zaměstnanec po chybě nemusel vyplňovat znovu.
  values?: { startDate?: string; endDate?: string };
};

// Rezervace zařízení. Každé nové půjčení je rezervace, výpůjčkou se stane až po „Vyzvednuto“ od admina.
export async function reserveDevice(_prev: ReserveState, formData: FormData): Promise<ReserveState> {
  const session = await requireSession();

  const input = Object.fromEntries(formData);
  const values = { startDate: String(input.startDate ?? ""), endDate: String(input.endDate ?? "") };

  const parsed = createBorrowingSchema(todayInPrague()).safeParse(input);
  if (!parsed.success) {
    // Ke každému poli jen první chyba (zod 4 jich u neplatného data vrací víc).
    const fieldErrors: ReserveState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (field === "startDate" || field === "endDate") fieldErrors[field] ??= issue.message;
    }
    const error = parsed.error.issues.some((i) => i.path[0] === "deviceId") ? "Neplatné zařízení." : undefined;
    return { error, fieldErrors, values };
  }
  const { deviceId, startDate, endDate } = parsed.data;

  const [item] = await db.select({ status: device.status }).from(device).where(eq(device.id, deviceId));
  if (!item) return { error: "Zařízení neexistuje.", values };
  if (item.status === "unavailable") return { error: "Zařízení je teď nedostupné, nejde rezervovat.", values };

  try {
    await db.insert(borrowing).values({ deviceId, userId: session.user.id, startDate, endDate, status: "reserved" });
  } catch (error) {
    // Překryv hlídá databáze (borrowing_no_overlap), spolehlivě i při dvou současných požadavcích.
    if (isOverlapError(error)) return { error: "V tomto termínu je zařízení už obsazené. Vyberte jiný termín.", values };
    throw error;
  }

  // Detail se znovu načte, aby nová rezervace byla hned vidět v obsazených termínech.
  revalidatePath(`/devices/${deviceId}`);
  return { message: PICKUP_MESSAGE };
}
