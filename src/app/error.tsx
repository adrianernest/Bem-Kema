"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section
      role="alert"
      className="mx-auto max-w-xl rounded-3xl border border-[var(--cabinet-border-strong)] bg-[var(--cabinet-surface)] p-6 sm:p-8"
    >
      <h1 className="text-2xl font-bold text-[var(--cabinet-primary)]">
        Halaman gagal dimuat
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-[var(--cabinet-text-muted)]">
        Koneksi ke layanan atau sumber data mengalami gangguan. Tekan Coba lagi untuk memuat ulang halaman.
      </p>
      {error.digest && (
        <p className="mt-3 font-mono text-xs text-[var(--cabinet-text-muted)]">
          Kode referensi: {error.digest}
        </p>
      )}
      <button
        type="button"
        onClick={reset}
        className="mt-5 inline-flex min-h-[44px] items-center rounded-full bg-[var(--cabinet-primary)] px-5 text-sm font-semibold text-[var(--cabinet-primary-fg)] hover:bg-[var(--cabinet-primary-hover)] active:opacity-90"
      >
        Coba lagi
      </button>
    </section>
  );
}
