"use client";

import { useActionState } from "react";
import { reserveDevice } from "./actions";

// Formulář rezervace. Klientský jen kvůli hláškám a stavu „Ukládám“, kontrola i uložení běží na serveru.
export default function ReserveForm({ deviceId, today }: { deviceId: number; today: string }) {
  const [state, formAction, pending] = useActionState(reserveDevice, {});

  return (
    <form action={formAction}>
      <input type="hidden" name="deviceId" value={deviceId} />

      {state.message && (
        <div className="alert alert-success" role="status">
          {state.message}
        </div>
      )}
      {state.error && (
        <div className="alert alert-danger" role="alert">
          {state.error}
        </div>
      )}

      <div className="row g-3 mb-3">
        <div className="col-sm-6">
          <label htmlFor="startDate" className="form-label">Od</label>
          <input id="startDate" name="startDate" type="date" required min={today}
            className={`form-control ${state.fieldErrors?.startDate ? "is-invalid" : ""}`}
            defaultValue={state.values?.startDate}
            aria-describedby={state.fieldErrors?.startDate ? "startDate-error" : undefined} />
          {state.fieldErrors?.startDate && (
            <div id="startDate-error" className="invalid-feedback">{state.fieldErrors.startDate}</div>
          )}
        </div>
        <div className="col-sm-6">
          <label htmlFor="endDate" className="form-label">Do</label>
          <input id="endDate" name="endDate" type="date" required min={today}
            className={`form-control ${state.fieldErrors?.endDate ? "is-invalid" : ""}`}
            defaultValue={state.values?.endDate}
            aria-describedby={state.fieldErrors?.endDate ? "endDate-error" : undefined} />
          {state.fieldErrors?.endDate && (
            <div id="endDate-error" className="invalid-feedback">{state.fieldErrors.endDate}</div>
          )}
        </div>
      </div>

      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
        {pending ? "Ukládám…" : "Rezervovat"}
      </button>
    </form>
  );
}
