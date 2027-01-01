import { getActiveCabinet, isModuleEnabled } from "@/modules/cabinet/queries";
import { ModuleUnavailable } from "@/components/ui/ModuleUnavailable";
import { TICKET_CATEGORY_LABELS, TICKET_STATUS_LABELS } from "@/modules/satya-kawal/sla";

export default async function SatyaKawalPage() {
  const cabinet = await getActiveCabinet();
  if (!isModuleEnabled(cabinet, "satya_kawal")) {
    return <ModuleUnavailable moduleName="Satya Kawal" />;
  }

  return (
    <div className="space-y-10">
      <header className="max-w-3xl space-y-2.5">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--cabinet-text)] sm:text-4xl">
          Satya Kawal
        </h1>
        <p className="text-sm leading-relaxed text-[var(--cabinet-text-muted)] sm:text-base">
          Kanal aduan mahasiswa dengan target respons awal maksimal 3×24 jam. Pelapor dapat memilih
          anonim atau terverifikasi (kontak disimpan terenkripsi) dan melacak perkembangan lewat kode
          tiket berformat <code className="font-mono text-[var(--cabinet-text)]">SK-2027-XXXX</code>.
        </p>
      </header>

      <p
        role="status"
        className="border-l-2 border-[var(--cabinet-border-strong)] pl-3 text-xs leading-relaxed text-[var(--cabinet-text-muted)]"
      >
        Formulir pengiriman dan pelacakan publik sedang menunggu integrasi database PostgreSQL dan
        verifikasi anti-spam. Halaman ini menampilkan struktur layanan sesuai Grand Desain 2027.
      </p>

      <section className="rounded-3xl border-t-2 border-[var(--cabinet-primary)] bg-[var(--cabinet-surface-muted)] p-6 sm:p-8">
        <h2 className="text-lg font-bold text-[var(--cabinet-text)]">
          Jalur aman khusus Satgas PPKS
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--cabinet-text-muted)]">
          Demi keselamatan pelapor, sistem tidak menyimpan kronologi kekerasan berat di formulir
          tiket umum. Laporan terkait Satgas PPKS langsung diarahkan ke kanal rujukan resmi yang
          terpisah dan terbatas aksesnya.
        </p>
      </section>

      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        <section>
          <h2 className="border-b border-[var(--cabinet-border)] pb-3 text-xl font-bold text-[var(--cabinet-text)]">
            Kategori aduan
          </h2>
          <ul className="divide-y divide-[var(--cabinet-border)] text-sm text-[var(--cabinet-text)]">
            {Object.values(TICKET_CATEGORY_LABELS).map((label) => (
              <li key={label} className="py-3">
                {label}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="border-b border-[var(--cabinet-border)] pb-3 text-xl font-bold text-[var(--cabinet-text)]">
            Tahapan penanganan publik
          </h2>
          <ol className="divide-y divide-[var(--cabinet-border)] text-sm text-[var(--cabinet-text)]">
            {Object.values(TICKET_STATUS_LABELS).map((label, idx) => (
              <li key={label} className="flex items-baseline gap-4 py-3">
                <span className="w-6 shrink-0 text-xs font-bold tabular-nums text-[var(--cabinet-primary)]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span>{label}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
