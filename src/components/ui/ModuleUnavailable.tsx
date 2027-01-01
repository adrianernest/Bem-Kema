import Link from "next/link";

export function ModuleUnavailable({
  moduleName,
  reason = "Pengurus kabinet belum mengaktifkan modul ini pada periode berjalan.",
}: {
  moduleName: string;
  reason?: string;
}) {
  return (
    <section
      role="status"
      className="mx-auto max-w-xl rounded-3xl border border-[var(--cabinet-border-strong)] bg-[var(--cabinet-surface-muted)] p-6 sm:p-8"
    >
      <h1 className="text-2xl font-bold text-[var(--cabinet-text)]">
        {moduleName} belum aktif
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-[var(--cabinet-text-muted)]">
        {reason}
      </p>
      <Link
        href="/"
        className="mt-5 inline-flex min-h-[44px] items-center rounded-full bg-[var(--cabinet-primary)] px-5 text-sm font-semibold text-[var(--cabinet-primary-fg)] hover:bg-[var(--cabinet-primary-hover)]"
      >
        Kembali ke beranda
      </Link>
    </section>
  );
}
