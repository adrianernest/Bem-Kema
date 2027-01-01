"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { withBasePath } from "@/lib/asset-path";
import { ScrollProgressBar } from "./ScrollProgressBar";

const LEFT_LINKS = [
  { href: "/filosofi", label: "Filosofi" },
  { href: "/struktur", label: "Struktur" },
  { href: "/satya-kawal", label: "Satya Kawal" },
  { href: "/kajian", label: "Kajian" },
];

const RIGHT_LINKS = [
  { href: "/prakarsa-temu", label: "Prakarsa Temu" },
  { href: "/satya-report", label: "Satya Report" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/admin", label: "Admin" },
];

const ALL_LINKS = [...LEFT_LINKS, ...RIGHT_LINKS];

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader({
  cabinetName,
  periodYear,
}: {
  cabinetName: string;
  periodYear: number;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 56);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "border-b border-[var(--cabinet-border)] bg-[var(--cabinet-canvas)]/95 shadow-[0_8px_24px_-20px_rgba(20,20,19,0.28)] backdrop-blur-sm"
          : "border-b border-transparent bg-[var(--cabinet-canvas)]"
      }`}
    >
      <div className="mx-auto grid max-w-[1360px] grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-3.5 sm:px-6">
        <nav aria-label="Navigasi utama kiri" className="hidden items-center gap-1.5 xl:flex">
          {LEFT_LINKS.map((link) => {
            const active = isRouteActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "inline-flex min-h-[44px] items-center rounded-full bg-[var(--cabinet-dark-surface)] px-4 text-xs font-semibold text-white"
                    : "inline-flex min-h-[44px] items-center rounded-full border border-[var(--cabinet-border)] bg-[var(--cabinet-surface-muted)] px-4 text-xs font-medium text-[var(--cabinet-text)] hover:border-[var(--cabinet-dark-surface)] hover:bg-white"
                }
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="xl:hidden" aria-hidden="true" />

        <Link
          href="/"
          aria-label={`Beranda BEM KEMA TUP, ${cabinetName} ${periodYear}`}
          className="inline-flex min-h-[44px] items-center justify-center gap-2.5 px-2 text-[var(--cabinet-text)] hover:opacity-80"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={withBasePath("/logo-bem-kema-tup.png")}
            alt="Logo BEM KEMA Telkom University Purwokerto"
            width={34}
            height={34}
            fetchPriority="high"
            className={`h-8.5 w-8.5 shrink-0 rounded-full object-contain transition-transform duration-300 ${
              scrolled ? "scale-[0.92]" : "scale-100"
            }`}
          />
          <span
            className={`overflow-hidden whitespace-nowrap text-xs font-bold uppercase tracking-[0.14em] text-[var(--cabinet-text)] transition-all duration-300 ${
              scrolled ? "max-w-0 opacity-0" : "max-w-[200px] opacity-100"
            }`}
          >
            Satya Prakarsa
          </span>
        </Link>

        <div className="flex items-center justify-end gap-1.5">
          <nav aria-label="Navigasi utama kanan" className="hidden items-center gap-1.5 xl:flex">
            {RIGHT_LINKS.map((link) => {
              const active = isRouteActive(pathname, link.href);
              const isAdmin = link.href === "/admin";
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={
                    active
                      ? "inline-flex min-h-[44px] items-center rounded-full bg-[var(--cabinet-primary)] px-4 text-xs font-semibold text-white"
                      : isAdmin
                        ? "inline-flex min-h-[44px] items-center rounded-full border border-[var(--cabinet-dark-surface)] bg-transparent px-4 text-xs font-semibold text-[var(--cabinet-text)] hover:bg-[var(--cabinet-dark-surface)] hover:text-white"
                        : "inline-flex min-h-[44px] items-center rounded-full border border-[var(--cabinet-border)] bg-[var(--cabinet-surface-muted)] px-4 text-xs font-medium text-[var(--cabinet-text)] hover:border-[var(--cabinet-dark-surface)] hover:bg-white"
                  }
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <button
            ref={triggerRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="nav-menu-mobile"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[var(--cabinet-border-strong)] bg-[var(--cabinet-surface-muted)] px-4 text-xs font-semibold text-[var(--cabinet-text)] hover:border-[var(--cabinet-dark-surface)] hover:bg-[var(--cabinet-dark-surface)] hover:text-white xl:hidden"
          >
            {menuOpen ? "Tutup" : "Menu"}
          </button>
        </div>
      </div>

      {/* Smooth height open/close mobile drawer */}
      <div
        id="nav-menu-mobile"
        data-open={menuOpen ? "true" : "false"}
        aria-hidden={!menuOpen}
        className="smooth-disclosure xl:hidden"
      >
        <div className="smooth-disclosure-inner">
          <nav
            aria-label="Navigasi seluler"
            className="border-t border-[var(--cabinet-border)] bg-[var(--cabinet-canvas)] px-4 py-4 sm:px-6"
          >
            <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {ALL_LINKS.map((link) => {
                const active = isRouteActive(pathname, link.href);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      tabIndex={menuOpen ? 0 : -1}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMenuOpen(false)}
                      className={
                        active
                          ? "flex min-h-[44px] items-center rounded-full bg-[var(--cabinet-dark-surface)] px-4 text-sm font-semibold text-white"
                          : "flex min-h-[44px] items-center rounded-full border border-[var(--cabinet-border)] bg-[var(--cabinet-surface-muted)] px-4 text-sm font-medium text-[var(--cabinet-text)] hover:border-[var(--cabinet-dark-surface)] hover:bg-white"
                      }
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </div>

      <ScrollProgressBar />
    </header>
  );
}
