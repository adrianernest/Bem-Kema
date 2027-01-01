import { getRegisteredBlockTypes } from "@/modules/cms-blocks/registry";

export default function AdminScaffoldPage() {
  const blocks = getRegisteredBlockTypes();

  return (
    <div className="space-y-8">
      <header className="max-w-3xl space-y-2.5">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--cabinet-text)] sm:text-4xl">
          Panel admin kabinet
        </h1>
        <p className="text-sm leading-relaxed text-[var(--cabinet-text-muted)] sm:text-base">
          Kerangka kerja panel internal untuk mengelola struktur organisasi, halaman publik, tiket
          Satya Kawal, jadwal Prakarsa Temu, dan pengesahan Satya Report.
        </p>
      </header>

      <p
        role="status"
        className="border-l-2 border-[var(--cabinet-border-strong)] pl-3 text-xs leading-relaxed text-[var(--cabinet-text-muted)]"
      >
        Belum tersedia sebagai konsol aktif: hubungkan autentikasi pengurus dan database PostgreSQL
        sebelum membuka halaman ini di produksi.
      </p>

      <section className="border-t border-[var(--cabinet-border)] pt-6">
        <h2 className="text-xl font-bold text-[var(--cabinet-text)]">
          Jenis blok konten terdaftar ({blocks.length})
        </h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {blocks.map((type) => (
            <li
              key={type}
              className="rounded-full border border-[var(--cabinet-border-strong)] bg-[var(--cabinet-surface-muted)] px-3.5 py-1.5 font-mono text-xs font-medium text-[var(--cabinet-text)]"
            >
              {type}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
