const QUARTERS = [
  {
    q: "Triwulan I",
    label: "Konsolidasi dan pemetaan",
    detail: "Peluncuran portal inti, pemetaan struktur, klinik awal, dan kesiapan Satya Kawal.",
    status: "Berjalan",
  },
  {
    q: "Triwulan II",
    label: "Akselerasi advokasi",
    detail: "Operasional Satya Kawal, Prakarsa Temu Jilid I, kajian strategis, dan Satya Report #1.",
    status: "Terjadwal",
  },
  {
    q: "Triwulan III",
    label: "Evaluasi dan penguatan",
    detail: "Satya Report #2, evaluasi UX bersama HIMA/UKM, dan pembukaan modul lanjutan pertama.",
    status: "Terjadwal",
  },
  {
    q: "Triwulan IV",
    label: "Penuntasan dan estafet",
    detail: "Satya Report #3 dan #4, arsip penuh 2027, serta panduan serah terima untuk periode 2028.",
    status: "Terjadwal",
  },
];

export default function RoadmapPage() {
  return (
    <div className="space-y-10">
      <header className="max-w-3xl space-y-2.5">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--cabinet-text)] sm:text-4xl">
          Roadmap 2027
        </h1>
        <p className="text-sm leading-relaxed text-[var(--cabinet-text-muted)] sm:text-base">
          Linimasa kerja empat triwulan Kabinet Satya Prakarsa 2027. Status pada daftar ini masih
          mengikuti baseline Grand Desain sampai terhubung ke pembaruan langsung dari database.
        </p>
      </header>

      <ol className="divide-y divide-[var(--cabinet-border)] border-y border-[var(--cabinet-border)]">
        {QUARTERS.map((item) => (
          <li
            key={item.q}
            className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-[140px_1fr_auto] sm:items-start sm:gap-8"
          >
            <span className="text-xs font-bold text-[var(--cabinet-primary)]">{item.q}</span>
            <div>
              <h2 className="text-xl font-bold text-[var(--cabinet-text)]">{item.label}</h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--cabinet-text-muted)]">
                {item.detail}
              </p>
            </div>
            <span className="text-xs font-semibold text-[var(--cabinet-text-muted)]">
              {item.status}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
