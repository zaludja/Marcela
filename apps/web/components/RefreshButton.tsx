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
      <i className="bi bi-arrow-clockwise me-1" aria-hidden="true" />
      {pending ? "Obnovuji…" : "Obnovit"}
    </button>
  );
}
