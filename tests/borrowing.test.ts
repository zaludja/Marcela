import { describe, expect, it } from "vitest";
import { createBorrowingSchema, isOverlapError } from "@pujcovna/shared";

// Pevný „dnešek“, aby testy dopadly stejně v kterýkoli den.
const schema = createBorrowingSchema("2026-12-15");

// Vrátí první chybovou hlášku u každého pole (stejně jako ji ukáže formulář), nebo null, když je vstup v pořádku.
// Zod 4 spouští pravidla .refine i po chybě formátu, takže jedno pole může mít víc chyb. První je ta podstatná.
const errorsOf = (input: Record<string, unknown>) => {
  const result = schema.safeParse(input);
  if (result.success) return null;
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) errors[issue.path.join(".")] ??= issue.message;
  return errors;
};

describe("formulář rezervace", () => {
  it("přijme termín od dneška na týden", () => {
    expect(errorsOf({ deviceId: "5", startDate: "2026-12-15", endDate: "2026-12-22" })).toBeNull();
  });

  it("přijme jednodenní rezervaci (začátek = konec)", () => {
    expect(errorsOf({ deviceId: "5", startDate: "2026-12-20", endDate: "2026-12-20" })).toBeNull();
  });

  it("převede id zařízení z textu formuláře na číslo", () => {
    expect(schema.parse({ deviceId: "5", startDate: "2026-12-15", endDate: "2026-12-16" }).deviceId).toBe(5);
  });

  it("odmítne konec před začátkem", () => {
    expect(errorsOf({ deviceId: "5", startDate: "2026-12-20", endDate: "2026-12-18" })).toEqual({
      endDate: "Konec nesmí být před začátkem.",
    });
  });

  it("odmítne začátek v minulosti", () => {
    expect(errorsOf({ deviceId: "5", startDate: "2026-12-14", endDate: "2026-12-20" })).toEqual({
      startDate: "Začátek nesmí být v minulosti.",
    });
  });

  it("odmítne prázdné a nesmyslné datum", () => {
    expect(errorsOf({ deviceId: "5", startDate: "", endDate: "2026-13-40" })).toEqual({
      startDate: "Zadejte platné datum začátku.",
      endDate: "Zadejte platné datum konce.",
    });
  });

  it("odmítne neexistující den v únoru", () => {
    expect(errorsOf({ deviceId: "5", startDate: "2027-02-30", endDate: "2027-03-01" })).toHaveProperty("startDate");
  });

  it("odmítne id zařízení, které není kladné celé číslo", () => {
    for (const deviceId of ["abc", "0", "-3", "1.5"]) {
      expect(errorsOf({ deviceId, startDate: "2026-12-15", endDate: "2026-12-16" })).toHaveProperty("deviceId");
    }
  });
});

describe("chyba překryvu termínů z databáze", () => {
  // Napodobím chybu tak, jak ji vyhodí Drizzle: obal s původní chybou Postgresu v cause.
  const dbError = (code: string) => new Error("Failed query: insert into borrowing …", { cause: { code } });

  it("pozná překryv termínů (kód 23P01)", () => {
    expect(isOverlapError(dbError("23P01"))).toBe(true);
  });

  it("jinou chybu databáze za překryv nepovažuje", () => {
    expect(isOverlapError(dbError("23505"))).toBe(false); // porušení unique
    expect(isOverlapError(new Error("bez příčiny"))).toBe(false);
    expect(isOverlapError("není to chyba")).toBe(false);
  });
});
