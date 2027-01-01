"use client";

import Link from "next/link";
import { useState } from "react";
import { withBasePath } from "@/lib/asset-path";

const FOOTER_GROUPS = [
  {
    key: "program",
    title: "Program unggulan",
    links: [
      { label: "Satya Kawal", href: "/satya-kawal" },
      { label: "Prakarsa Temu", href: "/prakarsa-temu" },
      { label: "Satya Report", href: "/satya-report" },
      { label: "Hub Kajian & Aksi", href: "/kajian" },
    ],
  },
  {
    key: "kemenkoan",
    title: "Kemenkoan dan kementerian",
    links: [
      { label: "Pohon hierarki kabinet", href: "/struktur" },
      { label: "Kemenkoan PSDM", href: "/struktur/kemenkoan-psdm" },
      { label: "Kemenkoan Relasi Publik", href: "/struktur/kemenkoan-relasi-publik" },
      { label: "Kemenkoan Riset & Media", href: "/struktur/kemenkoan-riset-media" },
    ],
  },
  {
    key: "tata-kelola",
    title: "Tata kelola dan arsip",
    links: [
      { label: "Filosofi Kabinet Satya Prakarsa", href: "/filosofi" },
      { label: "Roadmap 2027", href: "/roadmap" },
      { label: "Lingkar Strategis 3 Pilar", href: "/struktur/lingkar-3-pilar" },
      { label: "Panel admin kabinet", href: "/admin" },
    ],
  },
];

export function SiteFooter({
  cabinetName,
  tagline,
}: {
  cabinetName: string;
  tagline: string;
}) {
  const [openKey, setOpenKey] = useState<string | null>("program");

  return (
    <footer className="bg-[var(--cabinet-dark-surface)] text-[var(--cabinet-dark-text)]">
      <div className="mx-auto max-w-[1360px] px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[0.95fr_1.45fr]">
          <div className="flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={withBasePath("/logo-bem-kema-tup.png")}
                  alt="Logo BEM KEMA Telkom University Purwokerto"
                  width={40}
                  height={40}
                  loading="lazy"
                  decoding="async"
                  className="h-10 w-10 shrink-0 rounded-full bg-white object-contain p-0.5"
                />
                <span className="text-sm font-bold uppercase tracking-[0.14em] text-white">
                  {cabinetName}
                </span>
              </div>
              <p className="max-w-sm font-display text-2xl font-normal leading-snug text-white">
                {tagline}
              </p>
              <p className="max-w-sm text-xs leading-relaxed text-[var(--cabinet-dark-text)]">
                BEM KEMA Telkom University Purwokerto. Estafet dari Kabinet Jagaddhita Raksa
                (2026) menuju tata kelola yang siap diteruskan periode 2028+.
              </p>
            </div>

            <p className="text-xs text-[var(--cabinet-dark-text)]">
              Kabinet Satya Prakarsa 2027 · Telkom University Purwokerto
            </p>
          </div>

          <div className="divide-y divide-white/15 border-y border-white/15">
            {FOOTER_GROUPS.map((group) => {
              const expanded = openKey === group.key;
              return (
                <div key={group.key}>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={`footer-group-${group.key}`}
                    onClick={() => setOpenKey(expanded ? null : group.key)}
                    className="flex min-h-[56px] w-full items-center justify-between gap-4 py-3 text-left text-sm font-medium text-white hover:text-[var(--cabinet-primary-on-dark)] focus-visible:outline-white"
                  >
                    <span>{group.title}</span>
                    <span
                      aria-hidden="true"
                      className={`inline-block text-xl font-light text-[var(--cabinet-dark-text)] transition-transform duration-300 ${
                        expanded ? "rotate-45 text-white" : "rotate-0"
                      }`}
                    >
                      +
                    </span>
                  </button>
                  <div
                    id={`footer-group-${group.key}`}
                    data-open={expanded ? "true" : "false"}
                    aria-hidden={!expanded}
                    className="smooth-disclosure"
                  >
                    <div className="smooth-disclosure-inner">
                      <ul className="grid grid-cols-1 gap-x-8 gap-y-1 pb-5 sm:grid-cols-2">
                        {group.links.map((link) => (
                          <li key={link.href}>
                            <Link
                              href={link.href}
                              tabIndex={expanded ? 0 : -1}
                              className="inline-flex min-h-[44px] items-center text-sm text-[var(--cabinet-dark-text)] underline-offset-4 hover:text-white hover:underline focus-visible:outline-white"
                            >
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
}
