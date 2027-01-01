"use client";

import Link from "next/link";
import { useState } from "react";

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
    handler: "Kementerian Adkastrat",
    slaNote: "Target respons pertama maksimal 3×24 jam sejak laporan dibuat.",
    summary:
      "Tim Adkastrat memeriksa lokasi, kelengkapan bukti, dan konteks isu sebelum menetapkan tindak lanjut.",
    publicPreview: "Tim sedang melakukan verifikasi lapangan dan konfirmasi fakta terkait aduan.",
  },
  {
    number: "03",
    key: "study_escalation",
    title: "Kajian dan eskalasi",
    handler: "Adkastrat, Risdata, dan Menko Respub",
    slaNote: "Eskalasi otomatis ke Menko Respub dan Wapresma jika mendekati batas SLA.",
    summary:
      "Isu yang berdampak luas dikaji berbasis data atau diteruskan ke pimpinan kemenkoan untuk penyiapan sikap resmi.",
    publicPreview: "Aduan masuk tahap kajian data dan penyusunan rekomendasi tindak lanjut.",
  },
  {
    number: "04",
    key: "rectorate_audience",
    title: "Audiensi rektorat",
    handler: "Lingkar 3 Pilar dan Adkastrat",
    slaNote: "Terhubung ke indikator minimal 2 kajian diaudiensikan resmi per periode.",
    summary:
      "Temuan dan tuntutan disampaikan secara resmi kepada pimpinan kampus atau direktorat terkait.",
    publicPreview: "Rekomendasi telah dijadwalkan untuk audiensi bersama pimpinan kampus.",
  },
  {
    number: "05",
    key: "resolved",
    title: "Selesai dan tindak lanjut",
    handler: "Adkastrat (arsip publik)",
    slaNote: "Ringkasan hasil masuk rekap triwulanan Satya Report.",
    summary:
      "Catatan publik akhir menampilkan hasil tindak lanjut tanpa membuka identitas maupun kontak pelapor.",
    publicPreview: "Penanganan selesai. Ringkasan hasil dicatat pada rekap Satya Report.",
  },
];

export function SatyaKawalWorkflowAccordion() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeStage = WORKFLOW_STAGES[activeIndex] ?? WORKFLOW_STAGES[0]!;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.15fr] lg:items-start">
      <div
        role="region"
        aria-live="polite"
        aria-label={`Pratinjau tahap ${activeStage.number}: ${activeStage.title}`}
        className="panel-dark flex flex-col justify-between rounded-2xl p-6 sm:p-8"
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold tabular-nums text-[var(--cabinet-dark-text)]">
              Contoh pratinjau pelacakan
            </span>
            <span className="rounded-md bg-[var(--cabinet-dark-elevated)] px-2.5 py-1 font-mono text-xs font-semibold text-white">
              SK-2027-XXXX
            </span>
          </div>

          <div key={activeStage.key} className="animate-stage-swap">
            <p className="mt-5 text-xs font-semibold tabular-nums text-[var(--cabinet-dark-text)]">
              Tahap {activeStage.number} dari 05
            </p>
            <h3 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
              {activeStage.title}
            </h3>
          </div>

          <div
            className="mt-4 grid grid-cols-5 gap-1.5"
            aria-hidden="true"
          >
            {WORKFLOW_STAGES.map((stage, idx) => (
              <span
                key={stage.key}
                className={
                  idx <= activeIndex
                    ? "h-1.5 rounded-full bg-[var(--cabinet-primary)] transition-colors duration-300"
                    : "h-1.5 rounded-full bg-[var(--cabinet-dark-elevated)] transition-colors duration-300"
                }
              />
            ))}
          </div>

          <div key={`detail-${activeStage.key}`} className="animate-stage-swap mt-5 space-y-3 rounded-xl bg-[var(--cabinet-dark-elevated)] p-4">
            <div>
              <p className="text-xs font-medium text-[var(--cabinet-dark-text)]">
                Penanggung jawab
              </p>
              <p className="mt-0.5 text-sm font-semibold text-white">
                {activeStage.handler}
              </p>
            </div>
            <div className="border-t border-white/10 pt-3">
              <p className="text-xs font-medium text-[var(--cabinet-dark-text)]">
                Contoh catatan publik di tiket
              </p>
              <p className="mt-1 text-sm leading-relaxed text-white">
                {activeStage.publicPreview}
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-[var(--cabinet-dark-text)]">
            {activeStage.slaNote} Format <span className="font-mono">SK-2027-XXXX</span> hanya
            ilustrasi, bukan tiket nyata.
          </p>
        </div>

        <Link
          href="/satya-kawal"
          className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[var(--cabinet-primary)] px-5 text-sm font-semibold text-[var(--cabinet-primary-fg)] transition hover:bg-[var(--cabinet-primary-hover)] active:opacity-90"
        >
          Buka panduan Satya Kawal
        </Link>
      </div>

      <ol className="space-y-2.5">
        {WORKFLOW_STAGES.map((stage, idx) => {
          const expanded = idx === activeIndex;
          const panelId = `workflow-panel-${stage.key}`;
          const triggerId = `workflow-trigger-${stage.key}`;

          return (
            <li key={stage.key}>
              <button
                id={triggerId}
                type="button"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => setActiveIndex(idx)}
                className={
                  expanded
                    ? "flex min-h-[56px] w-full items-start justify-between gap-4 rounded-xl bg-[var(--cabinet-primary)] p-4 text-left text-[var(--cabinet-primary-fg)] transition"
                    : "panel-surface flex min-h-[56px] w-full items-start justify-between gap-4 rounded-xl p-4 text-left text-[var(--cabinet-text)] transition hover:border-[var(--cabinet-primary)] active:bg-[var(--cabinet-surface-muted)]"
                }
              >
                <div className="min-w-0">
                  <div className="flex items-baseline gap-3">
                    <span
                      className={
                        expanded
                          ? "text-xs font-bold tabular-nums text-white"
                          : "text-xs font-bold tabular-nums text-[var(--cabinet-primary)]"
                      }
                    >
                      ({stage.number})
                    </span>
                    <span className="text-base font-bold">{stage.title}</span>
                  </div>
                  {expanded && (
                    <p
                      id={panelId}
                      role="region"
                      aria-labelledby={triggerId}
                      className="animate-stage-swap mt-2 pl-9 text-sm leading-relaxed text-white"
                    >
                      {stage.summary}
                    </p>
                  )}
                </div>
                <span
                  aria-hidden="true"
                  className={
                    expanded
                      ? "shrink-0 text-xs font-semibold text-white"
                      : "shrink-0 text-xs font-medium text-[var(--cabinet-text-subtle)]"
                  }
                >
                  {expanded ? "Aktif" : "Buka"}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
