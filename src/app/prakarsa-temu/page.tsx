import { getActiveCabinet, isModuleEnabled } from "@/modules/cabinet/queries";
import { ModuleUnavailable } from "@/components/ui/ModuleUnavailable";

const COMPONENTS = [
  {
    title: "Klinik proposal dan LPJ",
    description:
      "Pendampingan draf dan pemeriksaan daftar administratif sebelum HIMA atau UKM mengajukan dokumen ke pihak kampus.",
  },
  {
    title: "Master kalender tanpa bentrok",
    description:
      "Jadwal terpadu BEM, HIMA, dan UKM dengan pengecekan otomatis bentrok waktu maupun ruangan.",
  },
  {
    title: "RSVP dan kehadiran forum",
    description:
      "Pendaftaran perwakilan HIMA/UKM pada setiap edisi Prakarsa Temu terhadap target kehadiran minimal 85%.",
  },
  {
    title: "Peta sumbatan anggaran",
    description:
      "Ringkasan agregat kendala pencairan dana ormawa tanpa membuka data pribadi pengurus.",
  },
];

export default async function PrakarsaTemuPage() {
  const cabinet = await getActiveCabinet();
  if (!isModuleEnabled(cabinet, "prakarsa_temu")) {
    return <ModuleUnavailable moduleName="Prakarsa Temu" />;
  }

  return (
    <div className="space-y-10">
      <header className="max-w-3xl space-y-2.5">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--cabinet-text)] sm:text-4xl">
          Prakarsa Temu
        </h1>
        <p className="text-sm leading-relaxed text-[var(--cabinet-text-muted)] sm:text-base">
          Ruang koordinasi dan asistensi administratif bagi HIMA dan UKM, dikelola bersama
          Kementerian Dalam Negeri dan Sekretaris Kabinet 2. Target pelaksanaan minimal 2 kali
          dalam satu periode dengan kehadiran ≥ 85%.
        </p>
      </header>

      <p
        role="status"
        className="border-l-2 border-[var(--cabinet-border-strong)] pl-3 text-xs leading-relaxed text-[var(--cabinet-text-muted)]"
      >
        Antarmuka pengajuan jadwal, klinik dokumen, dan RSVP belum dibuka karena autentikasi
        perwakilan ormawa serta database PostgreSQL belum terhubung.
      </p>

      <ol className="grid grid-cols-1 gap-x-10 gap-y-6 border-t border-[var(--cabinet-border)] pt-6 sm:grid-cols-2">
        {COMPONENTS.map((item, idx) => (
          <li key={item.title} className="border-b border-[var(--cabinet-border)] pb-6">
            <span className="text-xs font-bold tabular-nums text-[var(--cabinet-primary)]">
              {String(idx + 1).padStart(2, "0")}
            </span>
            <h2 className="mt-1 text-xl font-bold text-[var(--cabinet-text)]">{item.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--cabinet-text-muted)]">
              {item.description}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
