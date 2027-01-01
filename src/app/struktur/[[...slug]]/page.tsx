import { getActiveCabinet, getOrgTreeForCabinet } from "@/modules/cabinet/queries";
import { SATYA_PRAKARSA_ORG_UNITS } from "@/modules/org-structure/baseline-data";
import { StrukturTabs } from "@/modules/org-structure/StrukturTabs";

export function generateStaticParams() {
  return [
    { slug: [] },
    ...SATYA_PRAKARSA_ORG_UNITS.map((unit) => ({ slug: [unit.slug] })),
  ];
}

export default async function StrukturPage({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  const cabinet = await getActiveCabinet();
  const { tree } = await getOrgTreeForCabinet(cabinet.id);
  const selectedSlug = slug?.[0];

  return (
    <div className="space-y-8">
      <header className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--cabinet-primary)]">
          Struktur organisasi
        </p>
        <h1 className="text-3xl font-light tracking-[-0.03em] text-[var(--cabinet-text)] sm:text-5xl">
          Struktur {cabinet.name}
        </h1>
      </header>

      <StrukturTabs tree={tree} initialSlug={selectedSlug} />
    </div>
  );
}
