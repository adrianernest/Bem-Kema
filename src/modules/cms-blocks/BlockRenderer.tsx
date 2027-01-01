import Link from "next/link";
import { ExternalLink, FileText } from "lucide-react";
import type { CmsBlock } from "./registry";

const TIMELINE_STATUS_LABELS: Record<
  "scheduled" | "in_progress" | "completed",
  string
> = {
  scheduled: "Terjadwal",
  in_progress: "Berjalan",
  completed: "Selesai",
};

export function BlockRenderer({ blocks }: { blocks: CmsBlock[] }) {
  if (blocks.length === 0) {
    return (
      <section className="rounded-3xl border border-dashed border-[var(--cabinet-border-strong)] bg-[var(--cabinet-surface-muted)] p-8 text-center">
        <p className="text-sm text-[var(--cabinet-text-muted)]">
          Belum ada blok konten yang dipublikasikan untuk halaman ini. Tambahkan blok melalui panel admin.
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-12 sm:space-y-16">
      {blocks.map((block) => (
        <BlockItem key={block.id} block={block} />
      ))}
    </div>
  );
}

function BlockItem({ block }: { block: CmsBlock }) {
  switch (block.type) {
    case "Hero":
      return (
        <section className="border-b border-[var(--cabinet-border)] pb-10 pt-2">
          <h1 className="max-w-3xl text-3xl font-bold leading-tight tracking-tight text-[var(--cabinet-text)] sm:text-5xl">
            {block.data.title}
          </h1>
          {block.data.subtitle && (
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--cabinet-text-muted)] sm:text-lg">
              {block.data.subtitle}
            </p>
          )}
          {(block.data.primaryCta || block.data.secondaryCta) && (
            <div className="mt-7 flex flex-wrap gap-3">
              {block.data.primaryCta && (
                <Link
                  href={block.data.primaryCta.href}
                  className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--cabinet-primary)] px-5 text-sm font-semibold text-[var(--cabinet-primary-fg)] transition hover:bg-[var(--cabinet-primary-hover)] active:opacity-90"
                >
                  {block.data.primaryCta.label}
                </Link>
              )}
              {block.data.secondaryCta && (
                <Link
                  href={block.data.secondaryCta.href}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--cabinet-border-strong)] bg-[var(--cabinet-surface)] px-5 text-sm font-semibold text-[var(--cabinet-text)] transition hover:border-[var(--cabinet-primary)] hover:text-[var(--cabinet-primary)] active:bg-[var(--cabinet-surface-muted)]"
                >
                  {block.data.secondaryCta.label}
                </Link>
              )}
            </div>
          )}
        </section>
      );

    case "DataMetric":
      return (
        <section className="space-y-4">
          {block.data.heading && (
            <h2 className="text-2xl font-bold text-[var(--cabinet-text)]">
              {block.data.heading}
            </h2>
          )}
          <dl className="grid grid-cols-1 divide-y divide-[var(--cabinet-border)] border-y border-[var(--cabinet-border)] sm:grid-cols-2 sm:divide-y-0 sm:gap-x-8 lg:grid-cols-4">
            {block.data.items.map((item, idx) => (
              <div key={`${block.id}-${idx}`} className="py-5">
                <dt className="text-xs font-medium text-[var(--cabinet-text-muted)]">
                  {item.label}
                </dt>
                <dd className="mt-1.5 text-2xl font-bold tabular-nums text-[var(--cabinet-primary)]">
                  {item.value}
                </dd>
                {item.note && (
                  <p className="mt-1 text-xs text-[var(--cabinet-text-muted)]">
                    {item.note}
                  </p>
                )}
              </div>
            ))}
          </dl>
        </section>
      );

    case "PhilosophyGrid": {
      const gridCols =
        block.data.columns === 4
          ? "lg:grid-cols-4"
          : block.data.columns === 3
            ? "lg:grid-cols-3"
            : "sm:grid-cols-2";
      return (
        <section className="space-y-5">
          <h2 className="text-2xl font-bold text-[var(--cabinet-text)]">
            {block.data.heading}
          </h2>
          <ol className={`grid grid-cols-1 gap-x-8 gap-y-6 ${gridCols}`}>
            {block.data.items.map((item, idx) => (
              <li
                key={`${block.id}-${idx}`}
                className="border-t border-[var(--cabinet-border)] pt-4"
              >
                <span className="text-xs font-semibold tabular-nums text-[var(--cabinet-primary)]">
                  {String(idx + 1).padStart(2, "0")}
                  {item.tag ? ` · ${item.tag.replaceAll("_", " ")}` : ""}
                </span>
                <h3 className="mt-1.5 text-base font-bold text-[var(--cabinet-text)]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--cabinet-text-muted)]">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>
        </section>
      );
    }

    case "ActionTracker": {
      const [lead, ...rest] = block.data.items;
      return (
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-[var(--cabinet-text)]">
            {block.data.heading}
          </h2>
          {lead && (
            <article className="rounded-3xl border-t-2 border-[var(--cabinet-primary)] bg-[var(--cabinet-surface-muted)] p-6 sm:flex sm:items-end sm:justify-between sm:gap-8 sm:p-8">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-[var(--cabinet-primary)]">
                  Status: {lead.status}
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold text-[var(--cabinet-text)]">
                  {lead.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--cabinet-text-muted)] sm:text-base">
                  {lead.description}
                </p>
              </div>
              {lead.href && (
                <Link
                  href={lead.href}
                  className="mt-5 inline-flex min-h-[44px] shrink-0 items-center rounded-full bg-[var(--cabinet-primary)] px-5 text-sm font-semibold text-[var(--cabinet-primary-fg)] hover:bg-[var(--cabinet-primary-hover)] sm:mt-0"
                >
                  Buka {lead.title}
                </Link>
              )}
            </article>
          )}
          {rest.length > 0 && (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              {rest.map((item, idx) => (
                <article
                  key={`${block.id}-${idx}`}
                  className="flex flex-col justify-between border-t border-[var(--cabinet-border)] pt-5"
                >
                  <div>
                    <p className="text-xs font-semibold text-[var(--cabinet-text-muted)]">
                      Status: {item.status}
                    </p>
                    <h3 className="mt-1.5 text-lg font-bold text-[var(--cabinet-text)]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--cabinet-text-muted)]">
                      {item.description}
                    </p>
                  </div>
                  {item.href && (
                    <Link
                      href={item.href}
                      className="mt-4 inline-flex min-h-[44px] items-center self-start text-sm font-semibold text-[var(--cabinet-primary)] underline underline-offset-4 hover:text-[var(--cabinet-primary-hover)]"
                    >
                      Buka {item.title}
                    </Link>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      );
    }

    case "Timeline":
      return (
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-[var(--cabinet-text)]">
            {block.data.heading}
          </h2>
          <ol className="divide-y divide-[var(--cabinet-border)] border-y border-[var(--cabinet-border)]">
            {block.data.items.map((item, idx) => (
              <li
                key={`${block.id}-${idx}`}
                className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-[140px_1fr_auto] sm:items-start sm:gap-6"
              >
                <span className="text-xs font-semibold text-[var(--cabinet-primary)]">
                  {item.label}
                </span>
                <div>
                  <h3 className="text-base font-bold text-[var(--cabinet-text)]">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="mt-1 text-sm leading-relaxed text-[var(--cabinet-text-muted)]">
                      {item.description}
                    </p>
                  )}
                </div>
                <span className="text-xs font-semibold text-[var(--cabinet-text-muted)]">
                  {TIMELINE_STATUS_LABELS[item.status]}
                </span>
              </li>
            ))}
          </ol>
        </section>
      );

    case "RichText":
      return (
        <section className="max-w-3xl space-y-3">
          {block.data.heading && (
            <h2 className="text-2xl font-bold text-[var(--cabinet-text)]">
              {block.data.heading}
            </h2>
          )}
          {block.data.paragraphs.map((paragraph, idx) => (
            <p
              key={`${block.id}-${idx}`}
              className="text-sm leading-relaxed text-[var(--cabinet-text-muted)] sm:text-base"
            >
              {paragraph}
            </p>
          ))}
        </section>
      );

    case "Accordion":
      return (
        <section className="space-y-3">
          <h2 className="text-2xl font-bold text-[var(--cabinet-text)]">
            {block.data.heading}
          </h2>
          <div className="divide-y divide-[var(--cabinet-border)] border-y border-[var(--cabinet-border)]">
            {block.data.items.map((item, idx) => (
              <details key={`${block.id}-${idx}`} className="py-2">
                <summary className="flex min-h-[44px] items-center justify-between gap-4 font-semibold text-[var(--cabinet-text)]">
                  {item.question}
                </summary>
                <p className="pb-3 text-sm leading-relaxed text-[var(--cabinet-text-muted)]">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      );

    case "DocumentViewer":
      return (
        <section className="flex flex-wrap items-center justify-between gap-4 border-y border-[var(--cabinet-border)] py-6">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-[var(--cabinet-text)]">
              {block.data.heading}
            </h2>
            <p className="flex items-center gap-2 text-sm font-medium text-[var(--cabinet-text)]">
              <FileText className="h-4 w-4 shrink-0 text-[var(--cabinet-primary)]" aria-hidden="true" />
              {block.data.documentTitle}
            </p>
            {block.data.summary && (
              <p className="text-sm text-[var(--cabinet-text-muted)]">
                {block.data.summary}
              </p>
            )}
          </div>
          <a
            href={block.data.documentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--cabinet-primary)] px-4 text-sm font-semibold text-[var(--cabinet-primary-fg)] hover:bg-[var(--cabinet-primary-hover)]"
          >
            Buka dokumen
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        </section>
      );

    case "OrgTree":
      return (
        <section className="border-t border-[var(--cabinet-border)] pt-6">
          <h2 className="text-2xl font-bold text-[var(--cabinet-text)]">
            {block.data.heading}
          </h2>
          <p className="mt-1.5 text-sm text-[var(--cabinet-text-muted)]">
            Lihat susunan kabinet beserta tupoksi per unit.
          </p>
          <Link
            href={block.data.rootUnitSlug ? `/struktur/${block.data.rootUnitSlug}` : "/struktur"}
            className="mt-3 inline-flex min-h-[44px] items-center text-sm font-semibold text-[var(--cabinet-primary)] underline underline-offset-4 hover:text-[var(--cabinet-primary-hover)]"
          >
            Buka direktori struktur
          </Link>
        </section>
      );

    case "FormEmbed":
      return (
        <section className="rounded-3xl border-t-2 border-[var(--cabinet-primary)] bg-[var(--cabinet-surface-muted)] p-6">
          <h2 className="text-xl font-bold text-[var(--cabinet-text)]">
            {block.data.heading}
          </h2>
          {block.data.description && (
            <p className="mt-1.5 text-sm text-[var(--cabinet-text-muted)]">
              {block.data.description}
            </p>
          )}
          <Link
            href={block.data.targetHref ?? "/satya-kawal"}
            className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-[var(--cabinet-primary)] px-4 text-sm font-semibold text-[var(--cabinet-primary-fg)] hover:bg-[var(--cabinet-primary-hover)]"
          >
            Buka formulir
          </Link>
        </section>
      );

    case "Gallery":
      return (
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-[var(--cabinet-text)]">
            {block.data.heading}
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {block.data.items.map((item, idx) => (
              <figure key={`${block.id}-${idx}`} className="space-y-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.imageUrl}
                  alt={item.alt}
                  loading="lazy"
                  decoding="async"
                  className="aspect-video w-full rounded-2xl border border-[var(--cabinet-border)] object-cover"
                />
                {item.caption && (
                  <figcaption className="text-xs text-[var(--cabinet-text-muted)]">
                    {item.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </section>
      );
  }
}
