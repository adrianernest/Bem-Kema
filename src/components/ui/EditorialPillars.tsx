"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";

interface EditorialPillar {
  key: string;
  number: string;
  category: string;
  title: string;
  summary: string;
  action: string;
  href: string;
  cta: string;
  bg: string;
  art: "arch" | "bars" | "circles" | "grid";
}

const EDITORIAL_PILLARS: EditorialPillar[] = [
  {
    key: "fasilitas",
    number: "01",
    category: "Fasilitas",
    title: "Ketimpangan fasilitas dan lahan baru",
    summary: "Catatan forum FOSASI terkait pemerataan fasilitas belajar dan kejelasan lahan kampus.",
    action: "Pendataan bukti lapangan via Satya Kawal dan riset survei fasilitas untuk audiensi rektorat.",
    href: "/satya-kawal",
    cta: "Buka Satya Kawal",
    bg: "#EAE3D6",
    art: "arch",
  },
  {
    key: "kesejahteraan",
    number: "02",
    category: "Kesejahteraan",
    title: "Telkom Medika, TA, TAK, dan PPKS",
    summary: "Layanan kesehatan, aturan TA/TAK, penutupan unggahan, serta rujukan ruang aman.",
    action: "Respons aduan akademik SLA 3×24 jam dan jalur rujukan rahasia terpisah ke Satgas PPKS.",
    href: "/satya-kawal",
    cta: "Lihat alur aduan",
    bg: "#141413",
    art: "circles",
  },
  {
    key: "ormawa",
    number: "03",
    category: "Ormawa",
    title: "Birokrasi dan dana HIMA/UKM",
    summary: "Sinkronisasi jadwal kegiatan, klinik proposal/LPJ, dan keterbukaan pencairan anggaran.",
    action: "Klinik teknis sebelum pengajuan kampus dan kalender terpadu anti-bentrok di Prakarsa Temu.",
    href: "/prakarsa-temu",
    cta: "Buka Prakarsa Temu",
    bg: "#9F1521",
    art: "bars",
  },
  {
    key: "tata-kelola",
    number: "04",
    category: "Tata kelola",
    title: "Gerakan terukur dan terbuka",
    summary: "Transformasi organisasi menuju capaian berbasis data dan pelaporan publik rutin.",
    action: "Publikasi empat edisi Satya Report dan pelacakan target kinerja di halaman Roadmap.",
    href: "/satya-report",
    cta: "Buka Satya Report",
    bg: "#DDD6C9",
    art: "grid",
  },
];

function EditorialArt({ art, bg }: { art: EditorialPillar["art"]; bg: string }) {
  const isDark = bg === "#141413" || bg === "#9F1521";
  const stroke = isDark ? "rgba(255,255,255,0.45)" : "rgba(20,20,19,0.28)";
  const accent = bg === "#9F1521" ? "#FFFFFF" : "#9F1521";

  return (
    <svg viewBox="0 0 200 220" aria-hidden="true" className="editorial-art-svg h-full w-full">
      {art === "arch" && (
        <>
          <path d="M30 220 V110 A70 70 0 0 1 170 110 V220" fill="none" stroke={stroke} strokeWidth="1.5" />
          <path d="M58 220 V120 A42 42 0 0 1 142 120 V220" fill={accent} fillOpacity="0.9" />
          <circle cx="100" cy="64" r="10" fill="#141413" />
        </>
      )}
      {art === "circles" && (
        <>
          <circle cx="100" cy="110" r="72" fill="none" stroke={stroke} strokeWidth="1.2" />
          <circle cx="100" cy="110" r="48" fill="none" stroke="#E85D68" strokeWidth="1.5" />
          <circle cx="100" cy="110" r="22" fill={accent} />
        </>
      )}
      {art === "bars" && (
        <>
          {[60, 102, 138, 168].map((h, i) => (
            <rect
              key={h}
              x={28 + i * 38}
              y={200 - h}
              width="24"
              height={h}
              fill={i === 2 ? "#FFFFFF" : "rgba(255,255,255,0.28)"}
            />
          ))}
        </>
      )}
      {art === "grid" && (
        <>
          {Array.from({ length: 4 }, (_, r) =>
            Array.from({ length: 4 }, (_, c) => (
              <rect
                key={`${r}-${c}`}
                x={32 + c * 36}
                y={40 + r * 36}
                width="26"
                height="26"
                fill={(r + c) % 5 === 0 ? accent : stroke}
              />
            )),
          )}
        </>
      )}
    </svg>
  );
}

export function EditorialPillars() {
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-[var(--cabinet-border)] pt-6">
        <h2 className="text-xl font-normal text-[var(--cabinet-text)] sm:text-2xl">
          Fokus pengawalan 2027
        </h2>
        <p className="text-xs text-[var(--cabinet-text-subtle)]">
          Empat urgensi Grand Desain (tekan kartu untuk melihat rencana tindak)
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {EDITORIAL_PILLARS.map((pillar, idx) => {
          const isOpen = expandedKey === pillar.key;
          return (
            <article
              key={pillar.key}
              style={{ "--stagger-i": idx } as CSSProperties}
              className="reveal-stagger-item flex flex-col"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`pillar-detail-${pillar.key}`}
                onClick={() => setExpandedKey(isOpen ? null : pillar.key)}
                className="group flex flex-col text-left focus-visible:outline-[var(--cabinet-primary)]"
              >
                <div
                  style={{ backgroundColor: pillar.bg }}
                  className="aspect-[4/5] w-full overflow-hidden rounded-3xl p-6 transition-all duration-300 group-hover:-translate-y-1.5 group-hover:shadow-[0_16px_30px_-20px_rgba(20,20,19,0.35)]"
                >
                  <EditorialArt art={pillar.art} bg={pillar.bg} />
                </div>

                <p className="mt-4 text-xs font-medium text-[var(--cabinet-text-subtle)]">
                  {pillar.number} · {pillar.category}
                </p>
                <h3 className="mt-1 text-base font-semibold leading-snug text-[var(--cabinet-text)] transition-colors duration-200 group-hover:text-[var(--cabinet-primary)]">
                  {pillar.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--cabinet-text-muted)]">
                  {pillar.summary}
                </p>
                <span className="link-glide mt-3 inline-flex min-h-[44px] items-center self-start text-xs font-semibold text-[var(--cabinet-primary)]">
                  {isOpen ? "Tutup rencana tindak" : "Lihat rencana tindak"}
                </span>
              </button>

              <div
                id={`pillar-detail-${pillar.key}`}
                data-open={isOpen ? "true" : "false"}
                aria-hidden={!isOpen}
                className="smooth-disclosure mt-1"
              >
                <div className="smooth-disclosure-inner">
                  <div className="rounded-2xl border border-[var(--cabinet-border)] bg-[var(--cabinet-surface-muted)] p-4">
                    <p className="text-xs leading-relaxed text-[var(--cabinet-text)]">
                      {pillar.action}
                    </p>
                    <Link
                      href={pillar.href}
                      tabIndex={isOpen ? 0 : -1}
                      className="btn-lift mt-3 inline-flex min-h-[44px] items-center rounded-full bg-[var(--cabinet-pill-bg)] px-4 text-xs font-semibold text-[var(--cabinet-text)] hover:bg-[var(--cabinet-dark-surface)] hover:text-white"
                    >
                      {pillar.cta}
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
