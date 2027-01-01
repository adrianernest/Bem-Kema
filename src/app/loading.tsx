export default function GlobalLoading() {
  return (
    <div className="space-y-6" aria-busy="true" role="status">
      <p className="text-sm font-medium text-[var(--cabinet-text-muted)]">
        Memuat halaman...
      </p>
      <div className="h-32 rounded-3xl border border-[var(--cabinet-border)] bg-[var(--cabinet-surface-muted)] motion-safe:animate-pulse" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-24 rounded-2xl border border-[var(--cabinet-border)] bg-[var(--cabinet-surface-muted)] motion-safe:animate-pulse"
          />
        ))}
      </div>
    </div>
  );
}
