import { z } from "zod";

// Pravidla pro formulář rezervace. Data jsou texty "RRRR-MM-DD" tak, jak je posílá <input type="date">.
// Texty ve stejném formátu jde porovnávat přímo ("2026-12-15" < "2026-12-20"), proto nepřevádím na Date.
// Dnešek dostávám jako parametr, aby šly testy psát bez závislosti na aktuálním dni.
export const createBorrowingSchema = (today: string) =>
  z
    .object({
      deviceId: z.coerce.number().int().positive(),
      startDate: z.iso.date({ error: "Zadejte platné datum začátku." }),
      endDate: z.iso.date({ error: "Zadejte platné datum konce." }),
    })
    .refine((data) => data.startDate >= today, {
      error: "Začátek nesmí být v minulosti.",
      path: ["startDate"],
    })
    .refine((data) => data.endDate >= data.startDate, {
      error: "Konec nesmí být před začátkem.",
      path: ["endDate"],
    });

export type BorrowingInput = z.infer<ReturnType<typeof createBorrowingSchema>>;

// Pozná chybu, kdy databáze odmítla rezervaci kvůli překryvu termínů (pravidlo borrowing_no_overlap).
// Postgres pro porušení exclusion constraintu vrací kód 23P01. Drizzle původní chybu ukládá do error.cause.
export const isOverlapError = (error: unknown) =>
  error instanceof Error &&
  typeof error.cause === "object" &&
  error.cause !== null &&
  "code" in error.cause &&
  error.cause.code === "23P01";
