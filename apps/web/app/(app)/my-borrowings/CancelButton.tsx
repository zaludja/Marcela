"use client";

import { cancelMyReservation } from "./actions";

// Tlačítko na zrušení rezervace. Před odesláním se prohlížeč zeptá, ať to nejde zrušit omylem.
export default function CancelButton({ borrowingId }: { borrowingId: number }) {
  return (
    <form
      action={cancelMyReservation}
      onSubmit={(e) => {
        if (!confirm("Opravdu zrušit rezervaci?")) e.preventDefault();
      }}
    >
      <input type="hidden" name="borrowingId" value={borrowingId} />
      <button type="submit" className="btn btn-sm btn-outline-danger">Zrušit</button>
    </form>
  );
}
