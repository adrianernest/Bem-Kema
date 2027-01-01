"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type FilterKey = "semua" | "fasilitas" | "kesejahteraan" | "ormawa" | "tata_kelola";

interface UrgencyCardData {
  number: string;
  filter: Exclude<FilterKey, "semua">;
  categoryLabel: string;
  title: string;
  summary: string;
  responsePlan: string;
  href: string;
  ctaLabel: string;
}

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "semua", label: "Semua" },
  { key: "fasilitas", label: "Fasilitas" },
  { key: "kesejahteraan", label: "Kesejahteraan" },
  { key: "ormawa", label: "Ormawa" },
  { key: "tata_kelola", label: "Tata kelola" },
];

const URGENCY_CARDS: UrgencyCardData[] = [
  {
    number: "01",
    filter: "fasilitas",
    categoryLabel: "Fasilitas",
    title: "Ketimpangan fasilitas dan lahan baru",
    summary: "Catatan forum FOSASI terkait pemerataan ruang belajar dan kepastian lahan kampus.",
    responsePlan:
      "Pendataan bukti lapangan via Satya Kawal dan riset survei fasilitas sebagai bahan audiensi rektorat.",
    href: "/satya-kawal",
    ctaLabel: "Lapor fasilitas",
  },
  {
    number: "02",
    filter: "kesejahteraan",
    categoryLabel: "Kesejahteraan",
    title: "Telkom Medika, TA, TAK, dan PPKS",
    summary: "Layanan kesehatan, aturan TA/TAK, penutupan unggahan, hingga rujukan ruang aman.",
    responsePlan:
      "Jalur aduan akademik umum dengan SLA 3×24 jam serta pengalihan rahasia ke Satgas PPKS.",
    href: "/satya-kawal",
    ctaLabel: "Lihat jalur aduan",
  },
  {
    number: "03",
    filter: "ormawa",
    categoryLabel: "Ormawa",
    title: "Birokrasi dan pendanaan HIMA/UKM",
    summary: "Penyelarasan jadwal, asistensi proposal/LPJ, dan kejelasan alur pencairan dana.",
    responsePlan:
      "Klinik proposal/LPJ, kalender kegiatan tanpa bentrok, dan pemetaan kendala anggaran lewat Prakarsa Temu.",
    href: "/prakarsa-temu",
    ctaLabel: "Buka Prakarsa Temu",
  },
  {
    number: "04",
    filter: "tata_kelola",
    categoryLabel: "Tata kelola",
    title: "Gerakan terukur dan dapat diaudit",
    summary: "Kebutuhan laporan kinerja terbuka dan standar respons yang dapat dipantau publik.",
    responsePlan:
      "Penerbitan empat edisi Satya Report triwulanan dan pemantauan target KPI di halaman Roadmap.",
    href: "/satya-report",
    ctaLabel: "Buka Satya Report",
  },
];

export function UrgencyFlipDeck() {
  const [filter, setFilter] = useState<FilterKey>("semua");
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const railRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const activeBtn = rail.querySelector<HTMLButtonElement>(`[data-filter="${filter}"]`);
    if (activeBtn) {
      setIndicator({ left: activeBtn.offsetLeft, width: activeBtn.offsetWidth });
    }
  }, [filter]);

  useEffect(() => {
    const onResize = () => {
      const rail = railRef.current;
      if (!rail) return;
      const activeBtn = rail.querySelector<HTMLButtonElement>(`[data-filter="${filter}"]`);
      if (activeBtn) {
        setIndicator({ left: activeBtn.offsetLeft, width: activeBtn.offsetWidth });
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [filter]);

  const visibleCards =
    filter === "semua"
      ? URGENCY_CARDS
      : URGENCY_CARDS.filter((card) => card.filter === filter);

  const toggleFlip = (num: string) => {
    setFlippedIds((prev) => ({ ...prev, [num]: !prev[num] }));
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--cabinet-primary)]">
            Empat persoalan utama
          </p>
          <h2 className="mt-2 text-3xl font-light leading-tight text-[var(--cabinet-text)] sm:text-4xl">
            Fokus pengawalan Kabinet Satya Prakarsa
          </h2>
        </div>

        <div
          ref={railRef}
          role="tablist"
          aria-label="Filter persoalan utama"
          className="relative flex gap-1 overflow-x-auto overflow-y-hidden border-b border-[var(--cabinet-border)]"
        >
          {FILTERS.map((item) => {
            const selected = filter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                data-filter={item.key}
                aria-selected={selected}
                onClick={() => setFilter(item.key)}
                className={
                  selected
                    ? "min-h-[44px] shrink-0 px-3.5 text-sm font-semibold text-[var(--cabinet-primary)] transition-colors duration-200 focus-visible:outline-offset-[-2px]"
                    : "min-h-[44px] shrink-0 px-3.5 text-sm font-normal text-[var(--cabinet-text-subtle)] transition-colors duration-200 hover:text-[var(--cabinet-text)] focus-visible:outline-offset-[-2px]"
                }
              >
                {item.label}
              </button>
            );
          })}
          <span
            aria-hidden="true"
            style={{
              transform: `translateX(${indicator.left}px)`,
              width: `${indicator.width}px`,
            }}
            className="pointer-events-none absolute bottom-0 left-0 h-0.5 bg-[var(--cabinet-primary)] transition-transform duration-300 ease-out"
          />
        </div>
      </div>

      <div
        key={filter}
        className={`animate-tab-panel grid grid-cols-1 gap-4 ${
          visibleCards.length === 1
            ? "max-w-md"
            : "sm:grid-cols-2 lg:grid-cols-4"
        }`}
      >
        {visibleCards.map((card) => {
          const isFlipped = Boolean(flippedIds[card.number]);
          return (
            <div key={card.number} className="flip-perspective min-h-[290px]">
              <div
                className="flip-card h-full w-full"
                data-flipped={isFlipped ? "true" : "false"}
              >
                <div className="flip-card-inner min-h-[290px]">
                  {/* Front face: matte obsidian */}
                  <div
                    aria-hidden={isFlipped}
                    className="flip-card-face flip-card-front flex flex-col justify-between border border-white/10 bg-[var(--cabinet-dark-surface)] p-6 text-white transition-colors duration-200 hover:border-[var(--cabinet-primary-on-dark)]"
                  >
                    <div>
                      <div className="flex items-center justify-between border-b border-white/15 pb-3">
                        <span className="text-xs font-semibold tabular-nums text-[var(--cabinet-primary-on-dark)]">
                          {card.number}
                        </span>
                        <span className="text-xs font-medium text-[var(--cabinet-dark-text)]">
                          {card.categoryLabel}
                        </span>
                      </div>
                      <h3 className="mt-5 text-xl font-normal leading-snug text-white">
                        {card.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-[var(--cabinet-dark-text)]">
                        {card.summary}
                      </p>
                    </div>
                    <button
                      type="button"
                      tabIndex={isFlipped ? -1 : 0}
                      aria-pressed={isFlipped}
                      onClick={() => toggleFlip(card.number)}
                      className="mt-6 inline-flex min-h-[44px] w-full items-center justify-between border-t border-white/15 pt-3 text-left text-xs font-semibold text-white transition-colors hover:text-[var(--cabinet-primary-on-dark)] focus-visible:outline-white"
                    >
                      <span>Lihat rencana tindak</span>
                      <span aria-hidden="true">+</span>
                    </button>
                  </div>

                  {/* Back face: deep Telkom Crimson */}
                  <div
                    aria-hidden={!isFlipped}
                    className="flip-card-face flip-card-back flex flex-col justify-between border border-[var(--cabinet-primary)] bg-[var(--cabinet-primary-hover)] p-6 text-white"
                  >
                    <div>
                      <div className="flex items-center justify-between border-b border-white/25 pb-3">
                        <span className="text-xs font-semibold tabular-nums text-white">
                          Tindak lanjut {card.number}
                        </span>
                        <button
                          type="button"
                          tabIndex={isFlipped ? 0 : -1}
                          aria-label={`Tutup detail ${card.title}`}
                          onClick={() => toggleFlip(card.number)}
                          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-end text-xs font-semibold text-white underline underline-offset-4 focus-visible:outline-white"
                        >
                          Tutup
                        </button>
                      </div>
                      <p className="mt-5 text-sm leading-relaxed text-white">
                        {card.responsePlan}
                      </p>
                    </div>
                    <Link
                      href={card.href}
                      tabIndex={isFlipped ? 0 : -1}
                      className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center bg-white px-4 text-xs font-semibold text-[var(--cabinet-primary)] transition hover:bg-[var(--cabinet-canvas)] focus-visible:outline-white"
                    >
                      {card.ctaLabel}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-[var(--cabinet-text-subtle)]">
        Tekan tombol Lihat rencana tindak pada kartu untuk membalik dan melihat tindak lanjut kabinet.
      </p>
    </div>
  );
}
