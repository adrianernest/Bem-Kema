"use client";

import Link from "next/link";
import { useState, type KeyboardEvent } from "react";

interface WorkflowStage {
  number: string;
  key: string;
  title: string;
  handler: string;
  slaNote: string;
  summary: string;
  publicPreview: string;
}

const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    number: "01",
    key: "received",
    title: "Diterima",
    handler: "Sistem Satya Kawal",
    slaNote: "Hitungan mundur SLA 3×24 jam dimulai saat tiket masuk.",
    summary:
      "Pelapor mengirim aduan secara anonim atau terverifikasi (kontak dienkripsi). Sistem langsung membuat kode tiket publik untuk pelacakan.",
    publicPreview: "Aduan telah diterima sistem Satya Kawal dan menunggu verifikasi awal.",
  },
  {
    number: "02",
    key: "field_verification",
    title: "Verifikasi lapangan",
    handler: "Kementerian Advokasi & Kajian Strategis",
    slaNote: "Target respons pertama maksimal 3×24 jam sejak laporan dibuat.",
    summary:
      "Tim Advokasi & Kajian Strategis memeriksa lokasi, kelengkapan bukti, dan konteks isu sebelum menetapkan tindak lanjut.",
    publicPreview: "Tim sedang melakukan verifikasi lapangan dan konfirmasi fakta terkait aduan.",
  },
  {
    number: "03",
    key: "study_escalation",
    title: "Kajian dan eskalasi",
    handler: "Advokasi & Kajian Strategis, Riset & Data, dan Menteri Koordinator Relasi Publik",
    slaNote:
      "Eskalasi otomatis ke Menteri Koordinator Relasi Publik dan Wakil Presiden Mahasiswa jika mendekati batas SLA.",
    summary:
      "Isu yang berdampak luas dikaji berbasis data atau diteruskan ke pimpinan kemenkoan untuk penyiapan sikap resmi.",
    publicPreview: "Aduan masuk tahap kajian data dan penyusunan rekomendasi tindak lanjut.",
  },
  {
    number: "04",
    key: "rectorate_audience",
    title: "Audiensi rektorat",
    handler: "Lingkar 3 Pilar dan Advokasi & Kajian Strategis",
    slaNote: "Terhubung ke indikator minimal 2 kajian diaudiensikan resmi per periode.",
    summary:
      "Temuan dan tuntutan disampaikan secara resmi kepada pimpinan kampus atau direktorat terkait.",
    publicPreview: "Rekomendasi telah dijadwalkan untuk audiensi bersama pimpinan kampus.",
  },
  {
    number: "05",
    key: "resolved",
    title: "Selesai dan tindak lanjut",
    handler: "Advokasi & Kajian Strategis (arsip publik)",
    slaNote: "Ringkasan hasil masuk rekap triwulanan Satya Report.",
    summary:
      "Catatan publik akhir menampilkan hasil tindak lanjut tanpa membuka identitas maupun kontak pelapor.",
    publicPreview: "Penanganan selesai. Ringkasan hasil dicatat pada rekap Satya Report.",
  },
];

export function SatyaKawalCarousel() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const total = WORKFLOW_STAGES.length;
  const current = WORKFLOW_STAGES[index] ?? WORKFLOW_STAGES[0]!;
  const nextPeek = WORKFLOW_STAGES[(index + 1) % total]!;

  const goPrev = () => {
    setDirection("prev");
    setIndex((prev) => (prev - 1 + total) % total);
  };

  const goNext = () => {
    setDirection("next");
    setIndex((prev) => (prev + 1) % total);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goNext();
    }
  };

  return (
    <div
      onKeyDown={onKeyDown}
      role="region"
      aria-roledescription="carousel"
      aria-label="Alur penanganan Satya Kawal"
      className="space-y-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--cabinet-primary-on-dark)]">
            Alur Satya Kawal
          </p>
          <h2 className="mt-2 text-3xl font-light text-white sm:text-4xl">
            Lima tahap pelacakan aduan terbuka
          </h2>
        </div>

        <div className="flex items-center gap-4">
          <p
            aria-live="polite"
            className="text-2xl font-light tabular-nums text-[var(--cabinet-dark-text)]"
          >
            <span className="font-semibold text-white">{index + 1}</span>/{total}
          </p>
          <div className="flex overflow-hidden rounded-full border border-white/25">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Tahap sebelumnya"
              className="group flex h-11 w-11 items-center justify-center border-r border-white/25 text-lg text-white hover:bg-[var(--cabinet-primary)] focus-visible:outline-white"
            >
              <span aria-hidden="true" className="inline-block transition-transform duration-200 group-hover:-translate-x-0.5">
                ‹
              </span>
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Tahap berikutnya"
              className="group flex h-11 w-11 items-center justify-center text-lg text-white hover:bg-[var(--cabinet-primary)] focus-visible:outline-white"
            >
              <span aria-hidden="true" className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">
                ›
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Boundary-straddling light card over dark->light seam */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_220px]">
        <article
          key={current.key}
          className={`${
            direction === "next" ? "animate-stage-swap" : "animate-stage-swap-prev"
          } grid grid-cols-1 overflow-hidden rounded-3xl border border-[var(--cabinet-border)] bg-[var(--cabinet-canvas)] text-[var(--cabinet-text)] md:grid-cols-[240px_1fr]`}
        >
          <div className="flex flex-col justify-between border-b border-[var(--cabinet-border)] bg-[var(--cabinet-surface-muted)] p-6 md:border-r md:border-b-0">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--cabinet-primary)]">
                Tahap {current.number}
              </p>
              <p className="mt-3 font-mono text-xs font-semibold text-[var(--cabinet-text)]">
                SK-2027-XXXX
              </p>
              <p className="mt-1 text-xs text-[var(--cabinet-text-subtle)]">
                Format kode ilustrasi (bukan tiket nyata)
              </p>
            </div>
            <div className="mt-6">
              <div className="grid grid-cols-5 gap-1" aria-hidden="true">
                {WORKFLOW_STAGES.map((stage, i) => (
                  <span
                    key={stage.key}
                    className={
                      i <= index
                        ? "h-1.5 scale-y-110 rounded-full bg-[var(--cabinet-primary)] transition-all duration-300"
                        : "h-1.5 rounded-full bg-[var(--cabinet-border)] transition-all duration-300"
                    }
                  />
                ))}
              </div>
              <p className="mt-2 text-xs font-medium text-[var(--cabinet-text-subtle)]">
                Penanggung jawab: <span className="font-semibold text-[var(--cabinet-text)]">{current.handler}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8">
            <div>
              <h3 className="text-2xl font-normal text-[var(--cabinet-text)] sm:text-3xl">
                {current.title}
              </h3>
              <p className="mt-4 border-l-2 border-[var(--cabinet-primary)] pl-4 text-sm leading-relaxed text-[var(--cabinet-text-muted)] sm:text-base">
                {current.summary}
              </p>
              <div className="mt-5 border-t border-[var(--cabinet-border)] pt-4">
                <p className="text-xs font-semibold text-[var(--cabinet-text-subtle)]">
                  Contoh catatan publik pada tiket
                </p>
                <p className="mt-1 text-sm text-[var(--cabinet-text)]">
                  {current.publicPreview}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[var(--cabinet-text-subtle)]">{current.slaNote}</p>
              <Link
                href="/satya-kawal"
                className="link-glide inline-flex min-h-[44px] items-center text-xs font-semibold uppercase tracking-[0.08em] text-[var(--cabinet-primary)] hover:text-[var(--cabinet-primary-hover)]"
              >
                Panduan Satya Kawal
              </Link>
            </div>
          </div>
        </article>

        <button
          type="button"
          onClick={goNext}
          className="group hidden flex-col justify-between rounded-3xl border border-white/15 bg-[var(--cabinet-dark-elevated)] p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--cabinet-primary-on-dark)] lg:flex"
        >
          <div>
            <p className="text-xs font-semibold tabular-nums text-[var(--cabinet-primary-on-dark)]">
              Berikutnya · {nextPeek.number}
            </p>
            <p className="mt-2 text-lg font-normal text-white">
              {nextPeek.title}
            </p>
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--cabinet-dark-text)] transition-transform duration-200 group-hover:translate-x-1">
            Geser tahap ›
          </p>
        </button>
      </div>
    </div>
  );
}
