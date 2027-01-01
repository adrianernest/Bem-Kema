"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { withBasePath } from "@/lib/asset-path";
import { OrgHierarchyTree } from "./OrgHierarchyTree";
import {
  collectUnitsByType,
  resolveStrukturTabSelection,
  SUBTAB_OVERVIEW,
  TAB_ALL,
  TAB_GOVERNANCE,
  TAB_TREE,
  type OrgUnitNode,
} from "./tree";

function shortLabelOf(node: OrgUnitNode): string {
  const custom = node.extraMeta?.shortLabel;
  return typeof custom === "string" && custom.trim().length > 0 ? custom : node.name;
}

function handleHorizontalTabKeys(
  event: KeyboardEvent<HTMLButtonElement>,
  keys: string[],
  currentIndex: number,
  onSelect: (nextKey: string) => void,
) {
  if (keys.length === 0) return;
  let nextIndex: number | null = null;
  if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % keys.length;
  if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + keys.length) % keys.length;
  if (event.key === "Home") nextIndex = 0;
  if (event.key === "End") nextIndex = keys.length - 1;

  if (nextIndex !== null) {
    event.preventDefault();
    const nextKey = keys[nextIndex]!;
    onSelect(nextKey);
    const targetBtn = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
      '[role="tab"]',
    )[nextIndex];
    targetBtn?.focus();
  }
}

function updateBrowserSlug(slug?: string) {
  if (typeof window === "undefined") return;
  const nextPath = withBasePath(slug ? `/struktur/${slug}` : "/struktur");
  if (window.location.pathname !== nextPath) {
    window.history.replaceState(null, "", nextPath);
  }
}

function useSlidingIndicator(activeKey: string) {
  const railRef = useRef<HTMLDivElement>(null);
  const prevKeyRef = useRef<string>(activeKey);
  const [style, setStyle] = useState<{ left: number; width: number }>({ left: 0, width: 0 });

  useEffect(() => {
    const measure = (scrollToActive: boolean) => {
      const rail = railRef.current;
      if (!rail) return;
      const activeBtn = rail.querySelector<HTMLButtonElement>(`[data-tab-key="${activeKey}"]`);
      if (activeBtn) {
        setStyle({ left: activeBtn.offsetLeft, width: activeBtn.offsetWidth });
        if (scrollToActive && rail.scrollWidth > rail.clientWidth) {
          const targetLeft =
            activeBtn.offsetLeft - rail.clientWidth / 2 + activeBtn.offsetWidth / 2;
          rail.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
        }
      }
    };
    const keyChanged = prevKeyRef.current !== activeKey;
    prevKeyRef.current = activeKey;
    measure(keyChanged);
    const onResize = () => measure(false);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [activeKey]);

  return { railRef, style };
}

function TupoksiPanel({ unit }: { unit: OrgUnitNode }) {
  const [roleTab, setRoleTab] = useState<"menteri" | "wakil">("menteri");
  const members = unit.members ?? [];
  const menteriList = members.filter((m) => !m.roleTitle.toLowerCase().includes("wakil"));
  const wakilList = members.filter((m) => m.roleTitle.toLowerCase().includes("wakil"));
  const activeList = roleTab === "menteri" ? menteriList : wakilList;
  const activeRoleLabel = roleTab === "menteri" ? "Menteri" : "Wakil Menteri";

  const tabIdPrefix = `tupoksi-${unit.slug}`;

  return (
    <div className="border-t border-[var(--cabinet-border)] pt-5 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--cabinet-text-subtle)]">
          Tupoksi pimpinan unit
        </p>
        <div
          role="tablist"
          aria-label={`Tupoksi ${unit.name}`}
          className="relative inline-grid grid-cols-2 rounded-full border border-[var(--cabinet-border-strong)] bg-white p-0.5"
        >
          <span
            aria-hidden="true"
            style={{
              transform: roleTab === "menteri" ? "translateX(0%)" : "translateX(100%)",
            }}
            className="pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-[var(--cabinet-primary)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          />
          {(["menteri", "wakil"] as const).map((tab, idx, arr) => {
            const selected = roleTab === tab;
            return (
              <button
                key={tab}
                id={`${tabIdPrefix}-tab-${tab}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`${tabIdPrefix}-panel-${tab}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setRoleTab(tab)}
                onKeyDown={(e) =>
                  handleHorizontalTabKeys(e, [...arr], idx, (k) =>
                    setRoleTab(k as "menteri" | "wakil"),
                  )
                }
                className={
                  selected
                    ? "relative z-10 min-h-[44px] rounded-full px-4 text-xs font-semibold text-white"
                    : "relative z-10 min-h-[44px] rounded-full px-4 text-xs font-medium text-[var(--cabinet-text)] hover:text-[var(--cabinet-primary)]"
                }
              >
                {tab === "menteri" ? "Menteri" : "Wakil Menteri"}
              </button>
            );
          })}
        </div>
      </div>

      <div
        key={`${tabIdPrefix}-${roleTab}`}
        id={`${tabIdPrefix}-panel-${roleTab}`}
        role="tabpanel"
        aria-labelledby={`${tabIdPrefix}-tab-${roleTab}`}
        className="animate-stage-swap mt-5"
      >
        {activeList.length > 0 ? (
          <div className="space-y-4">
            {activeList.map((member) => (
              <div key={member.id} className="border-t border-[var(--cabinet-border)] pt-3">
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--cabinet-primary)]">
                  {member.roleTitle}
                </p>
                <p className="mt-1 text-base font-semibold text-[var(--cabinet-text)]">
                  {member.fullName}
                </p>
                {member.duties.length > 0 && (
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-sm leading-relaxed text-[var(--cabinet-text-muted)]">
                    {member.duties.map((duty, i) => (
                      <li key={i}>{duty}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-[var(--cabinet-border-strong)] bg-[var(--cabinet-surface-muted)] px-4 py-4 text-sm leading-relaxed text-[var(--cabinet-text-muted)]">
            Nama dan tupoksi{" "}
            <strong className="font-semibold text-[var(--cabinet-text)]">{activeRoleLabel}</strong>{" "}
            untuk {unit.name} belum dimasukkan. Tambahkan datanya melalui panel admin saat daftar
            fungsionaris sudah final.
          </p>
        )}
      </div>
    </div>
  );
}

function UnitDetailSection({
  unit,
  headingLevel = "h2",
  showTupoksiTabs,
}: {
  unit: OrgUnitNode;
  headingLevel?: "h2" | "h3";
  showTupoksiTabs?: boolean;
}) {
  const Heading = headingLevel;
  const relatedLinks = Array.isArray(unit.extraMeta?.relatedLinks)
    ? unit.extraMeta.relatedLinks
    : [];

  if (showTupoksiTabs) {
    return (
      <article className="grid grid-cols-1 gap-6 pt-2 lg:grid-cols-[1.1fr_1fr] lg:gap-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--cabinet-primary)]">
            {unit.unitType === "kementerian" ? "Kementerian" : unit.unitType}
          </p>
          <Heading className="mt-2 text-2xl font-light text-[var(--cabinet-text)] sm:text-3xl">
            {unit.name}
          </Heading>
          {unit.description && (
            <p className="mt-4 max-w-2xl border-l-2 border-[var(--cabinet-primary)] pl-4 text-sm leading-relaxed text-[var(--cabinet-text-muted)] sm:text-base">
              {unit.description}
            </p>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {relatedLinks.map((link) => (
              <Link
                key={`${unit.slug}-${link.href}`}
                href={link.href}
                className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--cabinet-primary)] px-5 text-xs font-semibold uppercase tracking-[0.08em] text-white hover:bg-[var(--cabinet-primary-hover)]"
              >
                Buka {link.label}
              </Link>
            ))}
            <Link
              href={`/struktur/${unit.slug}`}
              className="link-glide inline-flex min-h-[44px] items-center text-xs font-semibold uppercase tracking-[0.08em] text-[var(--cabinet-primary)] hover:text-[var(--cabinet-primary-hover)]"
            >
              Tautan langsung
            </Link>
          </div>
        </div>
        <TupoksiPanel unit={unit} />
      </article>
    );
  }

  return (
    <article className="rounded-3xl border border-[var(--cabinet-border)] bg-white p-6 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--cabinet-primary)]">
          {unit.unitType === "pilar"
            ? "Pimpinan kabinet"
            : unit.unitType === "eksekutor"
              ? "Eksekutor tata kelola"
              : unit.unitType === "kemenkoan"
                ? "Kemenkoan"
                : "Kementerian"}
        </p>
        <Link
          href={`/struktur/${unit.slug}`}
          className="link-glide inline-flex min-h-[44px] items-center text-xs font-semibold uppercase tracking-[0.08em] text-[var(--cabinet-primary)] hover:text-[var(--cabinet-primary-hover)]"
        >
          Tautan langsung
        </Link>
      </div>
      {unit.unitType !== "pilar" && (
        <Heading className="mt-1 text-2xl font-light text-[var(--cabinet-text)]">
          {unit.name}
        </Heading>
      )}
      {unit.description && (
        <p className="mt-3 max-w-3xl border-l-2 border-[var(--cabinet-primary)] pl-4 text-sm leading-relaxed text-[var(--cabinet-text-muted)]">
          {unit.description}
        </p>
      )}
      {relatedLinks.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {relatedLinks.map((link) => (
            <Link
              key={`${unit.slug}-${link.href}`}
              href={link.href}
              className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--cabinet-border-strong)] bg-white px-4 text-xs font-semibold uppercase tracking-[0.06em] text-[var(--cabinet-text)] hover:border-[var(--cabinet-primary)] hover:bg-[var(--cabinet-primary)] hover:text-white"
            >
              Buka {link.label}
            </Link>
          ))}
        </div>
      )}
      {unit.members && unit.members.length > 0 && (
        <div
          className={
            unit.unitType === "pilar"
              ? "mt-4 space-y-3 border-t border-[var(--cabinet-border)] pt-5"
              : "mt-6 grid grid-cols-1 divide-y divide-[var(--cabinet-border)] border-t border-[var(--cabinet-border)] md:grid-cols-3 md:divide-x md:divide-y-0"
          }
        >
          {[...unit.members]
            .sort((a, b) => a.sortOrder - b.sortOrder)
            .map((member) => (
              <div
                key={member.id}
                className={
                  unit.unitType === "pilar"
                    ? "rounded-2xl border border-[var(--cabinet-border)] bg-[var(--cabinet-surface-muted)] p-5"
                    : "py-4 md:px-5 md:first:pl-0 md:last:pr-0"
                }
              >
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--cabinet-primary)]">
                  {member.roleTitle}
                </p>
                <p className="mt-1 text-base font-semibold text-[var(--cabinet-text)]">
                  {member.fullName}
                </p>
                {member.duties.length > 0 && (
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[var(--cabinet-text-muted)]">
                    {member.duties.map((duty, i) => (
                      <li key={i}>{duty}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
        </div>
      )}
    </article>
  );
}

function SubTabSection({
  kemenkoan,
  subTab,
  onSelectSubTab,
}: {
  kemenkoan: OrgUnitNode;
  subTab: string;
  onSelectSubTab: (kemenkoanSlug: string, childKey: string) => void;
}) {
  const subTabs = useMemo(
    () => [
      { key: SUBTAB_OVERVIEW, label: `Ringkasan (${kemenkoan.children.length})` },
      ...kemenkoan.children.map((child) => ({
        key: child.slug,
        label: shortLabelOf(child),
      })),
    ],
    [kemenkoan.children],
  );
  const { railRef, style: indicatorStyle } = useSlidingIndicator(subTab);
  const activeChild = kemenkoan.children.find((child) => child.slug === subTab) ?? null;

  return (
    <div className="space-y-6 rounded-3xl border border-[var(--cabinet-border)] bg-[var(--cabinet-surface-muted)] p-5 sm:p-8">
      <div
        ref={railRef}
        role="tablist"
        aria-label={`Kementerian di bawah ${kemenkoan.name}`}
        className="relative flex gap-0.5 overflow-x-auto overflow-y-hidden border-b border-[var(--cabinet-border)]"
      >
        {subTabs.map((st, idx) => {
          const selected = subTab === st.key;
          return (
            <button
              key={st.key}
              id={`subtab-${kemenkoan.slug}-${st.key}`}
              data-tab-key={st.key}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`subpanel-${kemenkoan.slug}-${st.key}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => onSelectSubTab(kemenkoan.slug, st.key)}
              onKeyDown={(e) =>
                handleHorizontalTabKeys(
                  e,
                  subTabs.map((t) => t.key),
                  idx,
                  (next) => onSelectSubTab(kemenkoan.slug, next),
                )
              }
              className={
                selected
                  ? "inline-flex min-h-[44px] shrink-0 items-center px-4 text-sm font-semibold text-[var(--cabinet-primary)] transition-colors duration-200 focus-visible:outline-offset-[-2px]"
                  : "inline-flex min-h-[44px] shrink-0 items-center px-4 text-sm font-normal text-[var(--cabinet-text-subtle)] transition-colors duration-200 hover:text-[var(--cabinet-text)] focus-visible:outline-offset-[-2px]"
              }
            >
              {st.label}
            </button>
          );
        })}
        <span
          aria-hidden="true"
          style={{
            transform: `translateX(${indicatorStyle.left}px)`,
            width: `${indicatorStyle.width}px`,
          }}
          className="pointer-events-none absolute bottom-0 left-0 h-0.5 bg-[var(--cabinet-primary)] transition-transform duration-300 ease-out"
        />
      </div>

      {activeChild ? (
        <div
          key={`${kemenkoan.slug}-${activeChild.slug}`}
          id={`subpanel-${kemenkoan.slug}-${activeChild.slug}`}
          role="tabpanel"
          aria-labelledby={`subtab-${kemenkoan.slug}-${activeChild.slug}`}
          className="animate-tab-panel"
        >
          <UnitDetailSection unit={activeChild} headingLevel="h3" showTupoksiTabs />
        </div>
      ) : (
        <div
          key={`${kemenkoan.slug}-${SUBTAB_OVERVIEW}`}
          id={`subpanel-${kemenkoan.slug}-${SUBTAB_OVERVIEW}`}
          role="tabpanel"
          aria-labelledby={`subtab-${kemenkoan.slug}-${SUBTAB_OVERVIEW}`}
          className="animate-tab-panel grid grid-cols-1 divide-y divide-[var(--cabinet-border)] md:grid-cols-2 md:divide-x md:divide-y-0"
        >
          {kemenkoan.children.map((child) => (
            <article
              key={child.id}
              className="flex flex-col justify-between py-5 md:px-6 md:first:pl-0 md:last:pr-0"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--cabinet-primary)]">
                  Kementerian
                </p>
                <h3 className="mt-1.5 text-lg font-medium text-[var(--cabinet-text)]">
                  {child.name}
                </h3>
                {child.description && (
                  <p className="mt-2 text-sm leading-relaxed text-[var(--cabinet-text-muted)]">
                    {child.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onSelectSubTab(kemenkoan.slug, child.slug)}
                className="mt-5 inline-flex min-h-[44px] items-center self-start text-xs font-semibold uppercase tracking-[0.08em] text-[var(--cabinet-primary)] underline underline-offset-4 hover:text-[var(--cabinet-primary-hover)]"
              >
                Buka detail &amp; tupoksi
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function StrukturTabs({
  tree,
  initialSlug,
}: {
  tree: OrgUnitNode[];
  initialSlug?: string;
}) {
  const pilarUnits = useMemo(() => collectUnitsByType(tree, "pilar"), [tree]);
  const eksekutorUnits = useMemo(() => collectUnitsByType(tree, "eksekutor"), [tree]);
  const kemenkoanUnits = useMemo(() => collectUnitsByType(tree, "kemenkoan"), [tree]);

  const initialSelection = useMemo(
    () => resolveStrukturTabSelection(tree, initialSlug),
    [tree, initialSlug],
  );

  const [topTab, setTopTab] = useState<string>(initialSelection.topTab);
  const [subTab, setSubTab] = useState<string>(initialSelection.subTab);
  const { railRef: topRailRef, style: topIndicator } = useSlidingIndicator(topTab);

  const totalUnitsCount =
    pilarUnits.length +
    eksekutorUnits.length +
    kemenkoanUnits.length +
    kemenkoanUnits.reduce((sum, k) => sum + k.children.length, 0);

  const topTabs = useMemo(
    () => [
      {
        key: TAB_ALL,
        label: "Semua unit",
        count: kemenkoanUnits.reduce((sum, k) => sum + k.children.length, 0),
      },
      {
        key: TAB_TREE,
        label: "Pohon hierarki",
        count: totalUnitsCount,
      },
      {
        key: TAB_GOVERNANCE,
        label: "3 Pilar & tata kelola",
        count: pilarUnits.length + eksekutorUnits.length,
      },
      ...kemenkoanUnits.map((k) => ({
        key: k.slug,
        label: shortLabelOf(k),
        count: k.children.length,
      })),
    ],
    [kemenkoanUnits, pilarUnits.length, eksekutorUnits.length, totalUnitsCount],
  );

  const activeKemenkoan = kemenkoanUnits.find((k) => k.slug === topTab) ?? null;

  const selectTopTab = (key: string) => {
    setTopTab(key);
    setSubTab(SUBTAB_OVERVIEW);
    if (key === TAB_ALL || key === TAB_TREE) updateBrowserSlug(undefined);
    else if (key === TAB_GOVERNANCE) updateBrowserSlug(pilarUnits[0]?.slug);
    else updateBrowserSlug(key);
  };

  const selectSubTab = (kemenkoanSlug: string, childKey: string) => {
    setSubTab(childKey);
    updateBrowserSlug(childKey === SUBTAB_OVERVIEW ? kemenkoanSlug : childKey);
  };

  const selectUnitFromTree = (unit: OrgUnitNode) => {
    const target = resolveStrukturTabSelection(tree, unit.slug);
    setTopTab(target.topTab);
    setSubTab(target.subTab);
    updateBrowserSlug(unit.slug);
  };

  if (tree.length === 0) {
    return (
      <section className="rounded-3xl border border-dashed border-[var(--cabinet-border-strong)] bg-[var(--cabinet-surface-muted)] p-8 text-center">
        <p className="text-sm text-[var(--cabinet-text-muted)]">
          Belum ada unit organisasi aktif untuk kabinet ini. Tambahkan unit melalui panel admin atau jalankan seed data.
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-8">
      <div
        ref={topRailRef}
        role="tablist"
        aria-label="Pilih Kemenkoan atau tata kelola"
        className="relative flex gap-0.5 overflow-x-auto overflow-y-hidden border-b border-[var(--cabinet-border)]"
      >
        {topTabs.map((tab, idx) => {
          const selected = topTab === tab.key;
          return (
            <button
              key={tab.key}
              id={`tab-${tab.key}`}
              data-tab-key={tab.key}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`panel-${tab.key}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => selectTopTab(tab.key)}
              onKeyDown={(e) =>
                handleHorizontalTabKeys(
                  e,
                  topTabs.map((t) => t.key),
                  idx,
                  selectTopTab,
                )
              }
              className={
                selected
                  ? "inline-flex min-h-[48px] shrink-0 items-center gap-1.5 px-3 text-sm font-semibold text-[var(--cabinet-primary)] transition-colors duration-200 focus-visible:outline-offset-[-2px]"
                  : "inline-flex min-h-[48px] shrink-0 items-center gap-1.5 px-3 text-sm font-normal text-[var(--cabinet-text-subtle)] transition-colors duration-200 hover:text-[var(--cabinet-text)] focus-visible:outline-offset-[-2px]"
              }
            >
              <span>{tab.label}</span>
              <span className="text-xs font-medium tabular-nums text-[var(--cabinet-text-subtle)]">
                ({tab.count})
              </span>
            </button>
          );
        })}
        <span
          aria-hidden="true"
          style={{
            transform: `translateX(${topIndicator.left}px)`,
            width: `${topIndicator.width}px`,
          }}
          className="pointer-events-none absolute bottom-0 left-0 h-0.5 bg-[var(--cabinet-primary)] transition-transform duration-300 ease-out"
        />
      </div>

      {topTab === TAB_ALL && (
        <section
          key={TAB_ALL}
          id={`panel-${TAB_ALL}`}
          role="tabpanel"
          aria-labelledby={`tab-${TAB_ALL}`}
          className="animate-tab-panel space-y-10"
        >
          {pilarUnits.map((pilar) => (
            <UnitDetailSection key={pilar.id} unit={pilar} headingLevel="h2" />
          ))}

          <div className="space-y-4 rounded-3xl border border-[var(--cabinet-border)] bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-2xl font-light text-[var(--cabinet-text)]">
                Eksekutor tata kelola ({eksekutorUnits.length})
              </h2>
              <button
                type="button"
                onClick={() => selectTopTab(TAB_GOVERNANCE)}
                className="link-glide inline-flex min-h-[44px] items-center text-xs font-semibold uppercase tracking-[0.08em] text-[var(--cabinet-primary)] hover:text-[var(--cabinet-primary-hover)]"
              >
                Buka rincian tata kelola
              </button>
            </div>
            <div className="grid grid-cols-1 divide-y divide-[var(--cabinet-border)] border-t border-[var(--cabinet-border)] sm:grid-cols-2 sm:divide-y-0 sm:gap-x-8 lg:grid-cols-4">
              {eksekutorUnits.map((unit) => (
                <article key={unit.id} className="py-4">
                  <h3 className="text-sm font-semibold text-[var(--cabinet-text)]">
                    {unit.name}
                  </h3>
                  {unit.description && (
                    <p className="mt-1 text-xs leading-relaxed text-[var(--cabinet-text-muted)]">
                      {unit.description}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-light text-[var(--cabinet-text)]">
              Kemenkoan dan kementerian ({kemenkoanUnits.length} kemenkoan)
            </h2>
            <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-[var(--cabinet-border)] bg-white md:grid-cols-3 md:divide-x md:divide-[var(--cabinet-border)]">
              {kemenkoanUnits.map((kem) => (
                <article
                  key={kem.id}
                  className="flex flex-col justify-between border-b border-[var(--cabinet-border)] p-6 last:border-b-0 md:border-b-0"
                >
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] tabular-nums text-[var(--cabinet-primary)]">
                      {kem.children.length} kementerian
                    </p>
                    <h3 className="mt-2 text-xl font-normal text-[var(--cabinet-text)]">
                      {kem.name}
                    </h3>
                    {kem.description && (
                      <p className="mt-2 text-sm leading-relaxed text-[var(--cabinet-text-muted)]">
                        {kem.description}
                      </p>
                    )}
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {kem.children.map((child) => (
                        <li key={child.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setTopTab(kem.slug);
                              setSubTab(child.slug);
                              updateBrowserSlug(child.slug);
                            }}
                            className="btn-lift inline-flex min-h-[44px] items-center rounded-full border border-[var(--cabinet-border-strong)] bg-white px-3.5 text-xs font-medium text-[var(--cabinet-text)] hover:border-[var(--cabinet-primary)] hover:bg-[var(--cabinet-primary)] hover:text-white"
                          >
                            {shortLabelOf(child)}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => selectTopTab(kem.slug)}
                    className="link-glide mt-6 inline-flex min-h-[44px] items-center self-start text-xs font-semibold uppercase tracking-[0.08em] text-[var(--cabinet-primary)] hover:text-[var(--cabinet-primary-hover)]"
                  >
                    Buka tab {shortLabelOf(kem)}
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {topTab === TAB_TREE && (
        <section
          key={TAB_TREE}
          id={`panel-${TAB_TREE}`}
          role="tabpanel"
          aria-labelledby={`tab-${TAB_TREE}`}
          className="animate-tab-panel space-y-4"
        >
          <p className="text-sm text-[var(--cabinet-text-muted)]">
            Klik fungsionaris atau unit pada pohon untuk membuka pop-up tupoksi secara langsung.
          </p>
          <OrgHierarchyTree tree={tree} onSelectUnit={selectUnitFromTree} />
        </section>
      )}

      {topTab === TAB_GOVERNANCE && (
        <section
          key={TAB_GOVERNANCE}
          id={`panel-${TAB_GOVERNANCE}`}
          role="tabpanel"
          aria-labelledby={`tab-${TAB_GOVERNANCE}`}
          className="animate-tab-panel space-y-6"
        >
          {pilarUnits.map((pilar) => (
            <UnitDetailSection key={pilar.id} unit={pilar} headingLevel="h2" />
          ))}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {eksekutorUnits.map((unit) => (
              <UnitDetailSection key={unit.id} unit={unit} headingLevel="h2" />
            ))}
          </div>
        </section>
      )}

      {activeKemenkoan && (
        <section
          key={activeKemenkoan.slug}
          id={`panel-${activeKemenkoan.slug}`}
          role="tabpanel"
          aria-labelledby={`tab-${activeKemenkoan.slug}`}
          className="animate-tab-panel space-y-6"
        >
          <div className="panel-dark flex flex-col justify-between gap-5 rounded-3xl p-6 sm:flex-row sm:items-end sm:p-8">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--cabinet-primary-on-dark)]">
                Kemenkoan
              </p>
              <h2 className="mt-2 text-2xl font-light text-white sm:text-3xl">
                {activeKemenkoan.name}
              </h2>
              {activeKemenkoan.description && (
                <p className="mt-3 border-l-2 border-[var(--cabinet-primary)] pl-4 text-sm font-light leading-relaxed text-[var(--cabinet-dark-text)]">
                  {activeKemenkoan.description}
                </p>
              )}
            </div>
            <div className="shrink-0 rounded-2xl border border-white/15 bg-[var(--cabinet-dark-elevated)] px-5 py-3 text-left sm:text-right">
              <p className="text-2xl font-light tabular-nums text-white">
                {activeKemenkoan.children.length}
              </p>
              <p className="text-xs uppercase tracking-[0.08em] text-[var(--cabinet-dark-text)]">
                Kementerian
              </p>
            </div>
          </div>

          <SubTabSection
            kemenkoan={activeKemenkoan}
            subTab={subTab}
            onSelectSubTab={selectSubTab}
          />
        </section>
      )}
    </div>
  );
}
