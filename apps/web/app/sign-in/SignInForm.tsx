"use client";

import { useActionState } from "react";
import { signIn } from "./actions";

// Formulář je klientský jen kvůli zobrazení chyby a stavu „přihlašuji“, samotné přihlášení běží na serveru.
export default function SignInForm() {
  const [state, formAction, pending] = useActionState(signIn, {});

  return (
    <form action={formAction}>
      {state.error && (
        <div className="alert alert-danger" role="alert">
          {state.error}
        </div>
      )}

      <div className="mb-4">
        <label htmlFor="email" className="form-label">E-mail</label>
        <div className="input-group">
          <span className="input-group-text"><i className="bi bi-envelope" aria-hidden="true" /></span>
          <input id="email" name="email" type="email" className="form-control" required autoFocus
            autoComplete="email" placeholder="jmeno@firma.cz" defaultValue={state.email} />
        </div>
      </div>

      <div className="mb-4">
        <label htmlFor="password" className="form-label">Heslo</label>
        <div className="input-group">
          <span className="input-group-text"><i className="bi bi-lock" aria-hidden="true" /></span>
          <input id="password" name="password" type="password" className="form-control" required
            autoComplete="current-password" />
        </div>
      </div>

      <div className="form-check mb-4">
        <input id="rememberMe" name="rememberMe" type="checkbox" className="form-check-input" />
        <label htmlFor="rememberMe" className="form-check-label">Zapamatovat si mě</label>
      </div>

      <button type="submit" className="btn btn-primary w-100" disabled={pending}>
        {pending ? "Přihlašuji…" : "Přihlásit se"}
      </button>
    </form>
  );
}
