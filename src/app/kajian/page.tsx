import { getActiveCabinet, isModuleEnabled } from "@/modules/cabinet/queries";
import { ModuleUnavailable } from "@/components/ui/ModuleUnavailable";

const EXTERNAL_PIPELINE = [
  { title: "Kajian isu", note: "Riset awal isu daerah atau nasional" },
  { title: "Konsolidasi BEM Banyumas Raya", note: "Penyelarasan pandangan lintas kampus" },
  { title: "Sikap resmi", note: "Menunggu persetujuan Lingkar 3 Pilar sebelum tayang" },
  { title: "Turun aksi dan tuntutan", note: "Pelaksanaan aksi dan penyampaian tuntutan" },
  { title: "Evaluasi pasca-aksi", note: "Tindak lanjut hasil dan arsip publik" },
];

export default async function KajianPage() {
  const cabinet = await getActiveCabinet();
  if (!isModuleEnabled(cabinet, "adkastrat_kajian")) {
    return <ModuleUnavailable moduleName="Hub Kajian & Aksi" />;
  }

  return (
    <div className="space-y-10">
      <header className="max-w-3xl space-y-2.5">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--cabinet-text)] sm:text-4xl">
          Hub Advokasi dan Kajian Strategis
        </h1>
        <p className="text-sm leading-relaxed text-[var(--cabinet-text-muted)] sm:text-base">
          Repositori kajian isu internal kampus, daerah, dan nasional. Setiap sikap resmi wajib
          melewati persetujuan Lingkar 3 Pilar sebelum dipublikasikan.
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-[var(--cabinet-text)]">
          Alur isu eksternal
        </h2>
        <ol className="grid grid-cols-1 divide-y divide-[var(--cabinet-border)] border-y border-[var(--cabinet-border)] lg:grid-cols-5 lg:divide-y-0 lg:divide-x">
          {EXTERNAL_PIPELINE.map((step, idx) => (
            <li key={step.title} className="py-4 lg:px-4 lg:first:pl-0 lg:last:pr-0">
              <span className="text-xs font-bold tabular-nums text-[var(--cabinet-primary)]">
                Tahap {idx + 1}
              </span>
              <h3 className="mt-1 text-sm font-bold text-[var(--cabinet-text)]">{step.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--cabinet-text-muted)]">
                {step.note}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <p className="border-l-2 border-[var(--cabinet-border-strong)] pl-3 text-xs leading-relaxed text-[var(--cabinet-text-muted)]">
        Belum ada dokumen kajian yang dipublikasikan. Target kabinet 2027 adalah minimal 2 kajian
        diaudiensikan secara resmi ke pimpinan kampus.
      </p>
    </div>
  );
}
