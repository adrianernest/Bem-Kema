import { getActiveCabinet, isModuleEnabled } from "@/modules/cabinet/queries";
import { ModuleUnavailable } from "@/components/ui/ModuleUnavailable";

const EDITIONS = [
  { quarter: "Triwulan I", label: "Satya Report #1", status: "Belum terbit" },
  { quarter: "Triwulan II", label: "Satya Report #2", status: "Belum terbit" },
  { quarter: "Triwulan III", label: "Satya Report #3", status: "Belum terbit" },
  { quarter: "Triwulan IV", label: "Satya Report #4", status: "Belum terbit" },
];

export default async function SatyaReportPage() {
  const cabinet = await getActiveCabinet();
  if (!isModuleEnabled(cabinet, "satya_report")) {
    return <ModuleUnavailable moduleName="Satya Report" />;
  }

  return (
    <div className="space-y-10">
      <header className="max-w-3xl space-y-2.5">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--cabinet-text)] sm:text-4xl">
          Satya Report
        </h1>
        <p className="text-sm leading-relaxed text-[var(--cabinet-text-muted)] sm:text-base">
          Empat edisi laporan kinerja dan keuangan triwulanan dalam ringkasan visual serta dokumen
          PDF resmi yang disahkan Presiden Mahasiswa dan Bendahara Umum.
        </p>
      </header>

      <ol className="divide-y divide-[var(--cabinet-border)] border-y border-[var(--cabinet-border)]">
        {EDITIONS.map((item) => (
          <li
            key={item.label}
            className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-[140px_1fr_auto] sm:items-center sm:gap-6"
          >
            <span className="text-xs font-semibold text-[var(--cabinet-primary)]">
              {item.quarter}
            </span>
            <span className="text-base font-bold text-[var(--cabinet-text)]">{item.label}</span>
            <span className="text-xs font-medium text-[var(--cabinet-text-muted)]">
              {item.status}
            </span>
          </li>
        ))}
      </ol>

      <p className="text-xs text-[var(--cabinet-text-muted)]">
        Belum ada edisi yang diterbitkan. Edisi pertama akan muncul di daftar ini setelah disahkan
        di akhir Triwulan I.
      </p>
    </div>
  );
}
