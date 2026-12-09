// Rozložení stránky 404 podle Volt NotFound (Themesberg, MIT), viz docs/THIRD_PARTY_LICENSES.md. Ilustrace je vlastní.
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = { title: "Stránka nenalezena | Půjčovna zařízení" };

// Next ji zobrazí pro každou neexistující adresu (a když kód zavolá notFound()).
export default function NotFound() {
  return (
    <main className="d-flex align-items-center justify-content-center min-vh-100 p-3 text-center">
      <div>
        <Image src="/illustrations/404.svg" alt="" width={800} height={471} className="img-fluid w-75" priority />
        <h1 className="text-primary mt-5">
          Stránka <span className="fw-bolder">nenalezena</span>
        </h1>
        <p className="lead my-4">Tahle stránka neexistuje. Možná jste přišli přes starý nebo špatný odkaz.</p>
        <Link href="/" className="btn btn-primary animate-hover">
          <i className="bi bi-chevron-left animate-left-3 me-2" aria-hidden="true" />
          Zpět na úvod
        </Link>
      </div>
    </main>
  );
}
