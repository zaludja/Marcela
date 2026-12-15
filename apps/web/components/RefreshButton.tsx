"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

// Znovu načte data stránky ze serveru, aniž by se přenačetla celá stránka.
export default function RefreshButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      className="btn btn-sm btn-outline-primary"
      disabled={pending}
      onClick={() => startTransition(() => router.refresh())}
    >
      {/* Během načítání se místo ikony točí kolečko (spinner z Bootstrapu), ať je vidět, že se něco děje. */}
      {pending ? (
        <span className="spinner-border spinner-border-sm me-1" aria-hidden="true" />
      ) : (
        <i className="bi bi-arrow-clockwise me-1" aria-hidden="true" />
      )}
      {pending ? "Obnovuji…" : "Obnovit"}
    </button>
  );
}
