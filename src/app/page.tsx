import Link from "next/link";
import type { CSSProperties } from "react";
import { withBasePath } from "@/lib/asset-path";
import { EditorialPillars } from "@/components/ui/EditorialPillars";
import { ExpandingShowcase } from "@/components/ui/ExpandingShowcase";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import {
  getActiveCabinet,
  getOrgTreeForCabinet,
  getPublishedPageBlocks,
} from "@/modules/cabinet/queries";
import { BlockRenderer } from "@/modules/cms-blocks/BlockRenderer";
import { validateBlocksSafely } from "@/modules/cms-blocks/registry";
import { OrgHierarchyTree } from "@/modules/org-structure/OrgHierarchyTree";
import { SatyaKawalCarousel } from "@/modules/satya-kawal/SatyaKawalCarousel";

const ANNOUNCEMENT_CARDS = [
  {
    key: "satya-kawal",
    category: "Advokasi · 2027",
    title: "Satya Kawal",
    summary:
      "Kanal aduan fasilitas, Telkom Medika, akademik/TA/TAK, dan birokrasi ormawa dengan opsi anonim serta rujukan rahasia Satgas PPKS.",
    specs: [
      { label: "Target SLA", value: "≥ 90% dalam 3×24 jam" },
      { label: "Pelaksana", value: "Advokasi & Kajian Strategis" },
      { label: "Akses", value: "Anonim / terverifikasi" },
    ],
    href: "/satya-kawal",
    cta: "Buka Satya Kawal",
  },
  {
    key: "prakarsa-temu",
    category: "Ormawa · 2027",
    title: "Prakarsa Temu",
    summary:
      "Klinik draf proposal dan LPJ, master kalender tanpa bentrok ruang, daftar hadir forum, dan pemetaan kendala anggaran ormawa.",
    specs: [
      { label: "Target forum", value: "Min. 2× per periode" },
      { label: "Kehadiran", value: "Target ≥ 85% HIMA/UKM" },
      { label: "Pelaksana", value: "Dalam Negeri & Sekretaris Kabinet 2" },
    ],
    href: "/prakarsa-temu",
    cta: "Buka Prakarsa Temu",
  },
  {
    key: "satya-report",
    category: "Transparansi · 2027",
    title: "Satya Report",
    summary:
      "Empat edisi rapor kinerja dan keuangan triwulanan dalam ringkasan visual dan dokumen PDF yang disahkan Presiden Mahasiswa dan Bendahara Umum.",
    specs: [
      { label: "Target terbit", value: "4 edisi (TW I–IV)" },
      { label: "Kajian resmi", value: "Min. 2 audiensi" },
      { label: "Pengesahan", value: "Presiden Mahasiswa & Bendahara Umum" },
    ],
    href: "/satya-report",
    cta: "Buka Satya Report",
  },
];

const SCATTERED_ISSUES = [
  "Fasilitas & lahan",
  "Telkom Medika",
  "Aturan TA & TAK",
  "Penutupan unggahan",
  "Birokrasi ormawa",
  "Dana HIMA/UKM",
  "Jadwal bentrok",
];

const HUB_DESTINATIONS = [
  { label: "Satya Kawal", note: "Aduan & SLA 3×24 jam", href: "/satya-kawal" },
  { label: "Prakarsa Temu", note: "Klinik LPJ & kalender", href: "/prakarsa-temu" },
  { label: "Satya Report", note: "Rapor 4 triwulan", href: "/satya-report" },
  { label: "Hub Kajian & Aksi", note: "Kampus, daerah, nasional", href: "/kajian" },
];

export default async function HomePage() {
  const cabinet = await getActiveCabinet();
  const [page, orgResult] = await Promise.all([
    getPublishedPageBlocks(cabinet.id, "beranda"),
    getOrgTreeForCabinet(cabinet.id),
  ]);

  if (page) {
    const blocks = validateBlocksSafely(page.blocks).validBlocks;
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <BlockRenderer blocks={blocks} />
      </div>
    );
  }

  return (
    <div className="space-y-16 pt-6 pb-20 sm:space-y-24 sm:pt-8 sm:pb-24">
      {/* Scroll-driven expanding dark media frame (adapted from anthropic.com MediaExpanding) */}
      <ExpandingShowcase />

      {/* 3-Column Warm Parchment Flagship Cards with pinned dl hairline spec rows */}
      <section className="mx-auto max-w-[1360px] px-4 sm:px-6">
        <RevealOnScroll>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {ANNOUNCEMENT_CARDS.map((card, idx) => (
              <article
                key={card.key}
                style={{ "--stagger-i": idx } as CSSProperties}
                className="reveal-stagger-item card-lift flex flex-col justify-between rounded-3xl border border-[var(--cabinet-border)] bg-[var(--cabinet-surface-muted)] p-6 hover:border-[var(--cabinet-border-strong)] sm:p-7"
              >
                <div>
                  <p className="text-xs font-medium text-[var(--cabinet-text-subtle)]">
                    {card.category}
                  </p>
                  <h2 className="mt-4 font-sans text-2xl font-semibold tracking-[-0.015em] text-[var(--cabinet-text)]">
                    {card.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--cabinet-text-muted)]">
                    {card.summary}
                  </p>
                </div>

                <div className="mt-8">
                  <dl className="divide-y divide-[var(--cabinet-border)] border-t border-[var(--cabinet-border)]">
                    {card.specs.map((spec) => (
                      <div
                        key={spec.label}
                        className="flex items-baseline justify-between gap-4 py-2.5 text-xs"
                      >
                        <dt className="text-[var(--cabinet-text-subtle)]">{spec.label}</dt>
                        <dd className="text-right font-semibold tabular-nums text-[var(--cabinet-text)]">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <Link
                    href={card.href}
                    className="btn-lift mt-5 inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[var(--cabinet-pill-bg)] px-4 text-xs font-semibold text-[var(--cabinet-text)] transition-colors hover:bg-[var(--cabinet-dark-surface)] hover:text-white"
                  >
                    {card.cta}
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-4 text-xs text-[var(--cabinet-text-subtle)]">
            Seluruh target angka di atas mengacu pada Grand Desain Kabinet Satya Prakarsa 2027
            (bukan capaian berjalan).
          </p>
        </RevealOnScroll>
      </section>

      {/* 4-Column Portrait Editorial Focus Cards */}
      <section className="mx-auto max-w-[1360px] px-4 sm:px-6">
        <RevealOnScroll>
          <EditorialPillars />
        </RevealOnScroll>
      </section>

      {/* Portal Satu Pintu Hub Diagram */}
      <section className="mx-auto max-w-[1360px] px-4 sm:px-6">
        <RevealOnScroll>
          <div className="rounded-3xl border border-[var(--cabinet-border)] bg-white p-6 sm:p-10">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[var(--cabinet-primary)]">
                Arsitektur satu pintu
              </p>
              <h2 className="mt-2 text-2xl font-normal text-[var(--cabinet-text)] sm:text-3xl">
                Dari aspirasi tersebar ke jalur resmi terukur
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_auto_1fr] lg:gap-6">
              <div>
                <p className="mb-3 text-xs font-medium text-[var(--cabinet-text-subtle)]">
                  Persoalan tersebar (catatan Grand Desain)
                </p>
                <ul className="flex flex-wrap gap-2">
                  {SCATTERED_ISSUES.map((issue, idx) => (
                    <li
                      key={issue}
                      style={{ "--stagger-i": idx } as CSSProperties}
                      className="reveal-stagger-item rounded-full border border-[var(--cabinet-border)] bg-[var(--cabinet-canvas)] px-3.5 py-2 text-xs font-medium text-[var(--cabinet-text)] transition-colors hover:border-[var(--cabinet-border-strong)]"
                    >
                      {issue}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col items-center gap-3 lg:flex-row lg:gap-0">
                <span
                  aria-hidden="true"
                  className="h-6 w-px border-l border-dashed border-[var(--cabinet-border-strong)] lg:h-px lg:w-10 lg:border-t lg:border-l-0"
                />
                <div className="flex flex-col items-center gap-2 rounded-3xl border border-[var(--cabinet-border)] bg-[var(--cabinet-surface-muted)] px-6 py-5 text-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={withBasePath("/logo-bem-kema-tup.png")}
                    alt="Hub BEM KEMA Telkom University Purwokerto"
                    width={64}
                    height={64}
                    loading="lazy"
                    decoding="async"
                    className="h-16 w-16 rounded-full object-contain"
                  />
                  <p className="text-xs font-bold text-[var(--cabinet-text)]">
                    Portal Satu Pintu
                  </p>
                  <p className="text-xs text-[var(--cabinet-text-subtle)]">BEM KEMA TUP</p>
                </div>
                <span
                  aria-hidden="true"
                  className="h-6 w-px border-l border-dashed border-[var(--cabinet-border-strong)] lg:h-px lg:w-10 lg:border-t lg:border-l-0"
                />
              </div>

              <ul className="divide-y divide-[var(--cabinet-border)] border-y border-[var(--cabinet-border)]">
                {HUB_DESTINATIONS.map((dest) => (
                  <li key={dest.href}>
                    <Link
                      href={dest.href}
                      className="group flex min-h-[48px] items-center justify-between gap-3 py-2.5 transition-all duration-200 hover:bg-[var(--cabinet-canvas)] hover:px-2.5"
                    >
                      <span className="text-sm font-semibold text-[var(--cabinet-text)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[var(--cabinet-primary)]">
                        {dest.label}
                      </span>
                      <span className="text-right text-xs text-[var(--cabinet-text-subtle)] transition-colors group-hover:text-[var(--cabinet-text)]">
                        {dest.note}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </RevealOnScroll>
      </section>

      {/* Satya Kawal 1/5 Stepper Carousel */}
      <section className="mx-auto max-w-[1360px] px-4 sm:px-6">
        <RevealOnScroll>
          <div className="rounded-3xl bg-[var(--cabinet-dark-surface)] p-6 text-white sm:p-10">
            <SatyaKawalCarousel />
          </div>
        </RevealOnScroll>
      </section>

      {/* Pohon Hierarki Fungsionaris */}
      <section id="pohon-hierarki" className="mx-auto max-w-[1360px] px-4 sm:px-6">
        <RevealOnScroll>
          <div className="flex flex-wrap items-end justify-between gap-4 border-t border-[var(--cabinet-border)] pt-8">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[var(--cabinet-primary)]">
                Struktur kabinet
              </p>
              <h2 className="mt-1.5 text-2xl font-normal text-[var(--cabinet-text)] sm:text-3xl">
                Pohon hierarki fungsionaris
              </h2>
              <p className="mt-2 text-sm text-[var(--cabinet-text-muted)]">
                Alur komando dari Lingkar Strategis 3 Pilar, Eksekutor Tata Kelola, hingga tiga
                kemenkoan dan delapan kementerian. Klik fungsionaris atau unit untuk membuka pop-up
                tupoksi.
              </p>
            </div>
            <Link
              href="/struktur"
              className="btn-lift inline-flex min-h-[44px] items-center rounded-full bg-[var(--cabinet-pill-bg)] px-5 text-xs font-semibold text-[var(--cabinet-text)] transition-colors hover:bg-[var(--cabinet-dark-surface)] hover:text-white"
            >
              Buka tab struktur
            </Link>
          </div>
          <div className="mt-6">
            <OrgHierarchyTree tree={orgResult.tree} />
          </div>
        </RevealOnScroll>
      </section>
    </div>
  );
}
