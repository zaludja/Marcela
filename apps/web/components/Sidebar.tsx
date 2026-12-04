"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

type MenuLink = { title: string; href: string; icon: string };

// Položky menu. Nová stránka v menu = nový řádek tady.
const MAIN_LINKS: MenuLink[] = [
  { title: "Přehled", href: "/", icon: "speedometer2" },
  { title: "Zařízení", href: "/devices", icon: "phone" },
  { title: "Moje výpůjčky", href: "/my-borrowings", icon: "journal-bookmark" },
  { title: "Žádosti o nákup", href: "/purchase-requests", icon: "bag-plus" },
];

const ADMIN_LINKS: MenuLink[] = [
  { title: "Správa zařízení", href: "/admin/devices", icon: "box-seam" },
  { title: "Výpůjčky", href: "/admin/borrowings", icon: "arrow-left-right" },
  { title: "Žádosti", href: "/admin/purchase-requests", icon: "inbox" },
];

// Aktivní je i podstránka (např. /devices/5 zvýrazní Zařízení), jen "/" musí sedět přesně.
const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

export default function Sidebar() {
  const pathname = usePathname();
  // Jen pro mobil: jestli je menu vysunuté. Na počítači je vidět vždy.
  const [show, setShow] = useState(false);

  const renderLinks = (links: MenuLink[]) =>
    links.map((link) => {
      const active = isActive(pathname, link.href);
      return (
        <li key={link.href} className={`nav-item ${active ? "active" : ""}`}>
          <Link
            href={link.href}
            className="nav-link"
            aria-current={active ? "page" : undefined}
            onClick={() => setShow(false)}
          >
            <i className={`bi bi-${link.icon} sidebar-icon`} aria-hidden="true" />
            <span className="sidebar-text">{link.title}</span>
          </Link>
        </li>
      );
    });

  const brand = (
    <Link href="/" className="sidebar-brand d-flex align-items-center text-white text-decoration-none">
      <Image src="/brand/logo.svg" alt="" width={20} height={34} className="me-2" />
      <span className="fw-bold">Půjčovna zařízení</span>
    </Link>
  );

  return (
    <>
      {/* Horní lišta jen na mobilu: logo a tlačítko pro vysunutí menu */}
      <div className="d-flex d-md-none align-items-center justify-content-between bg-primary px-4 py-3">
        {brand}
        <button
          type="button"
          className="btn btn-link text-white p-0 fs-3"
          aria-label="Otevřít menu"
          aria-controls="sidebar"
          aria-expanded={show}
          onClick={() => setShow(true)}
        >
          <i className="bi bi-list" aria-hidden="true" />
        </button>
      </div>

      <aside id="sidebar" className={`sidebar collapse d-md-block bg-primary text-white ${show ? "show" : ""}`}>
        <div className="sidebar-inner px-4 pt-3">
          <div className="d-flex align-items-center justify-content-between pb-4">
            {brand}
            <button
              type="button"
              className="btn btn-link text-white p-0 fs-4 d-md-none"
              aria-label="Zavřít menu"
              onClick={() => setShow(false)}
            >
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Hlavní menu">
            <ul className="nav flex-column">{renderLinks(MAIN_LINKS)}</ul>
            <hr className="my-3" />
            <h2 className="sidebar-heading text-white-50 px-3 mb-2">Administrace</h2>
            <ul className="nav flex-column">{renderLinks(ADMIN_LINKS)}</ul>
          </nav>
        </div>
      </aside>
    </>
  );
}
