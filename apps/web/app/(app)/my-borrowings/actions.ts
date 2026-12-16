"use server";

import { borrowing, db } from "@pujcovna/db";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";

// Zaměstnanec si zruší svou rezervaci, bez udání důvodu.
// Podmínky jsou přímo v dotazu: jen jeho vlastní a jen pokud je to pořád rezervace (běžící výpůjčku ukončí admin vrácením).
export async function cancelMyReservation(formData: FormData) {
  const session = await requireSession();
  const id = Number(formData.get("borrowingId"));
  if (!Number.isInteger(id) || id < 1) return;

  await db
    .update(borrowing)
    .set({ status: "cancelled" })
    .where(and(eq(borrowing.id, id), eq(borrowing.userId, session.user.id), eq(borrowing.status, "reserved")));

  revalidatePath("/my-borrowings");
}
