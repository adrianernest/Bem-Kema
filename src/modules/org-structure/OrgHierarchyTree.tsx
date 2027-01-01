"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { collectUnitsByType, type OrgUnitNode } from "./tree";

type OrgUnitMember = NonNullable<OrgUnitNode["members"]>[number];

type PopupSelection =
  | { kind: "member"; unit: OrgUnitNode; member: OrgUnitMember }
  | { kind: "unit"; unit: OrgUnitNode };

function shortLabelOf(node: OrgUnitNode): string {
  const custom = node.extraMeta?.shortLabel;
  return typeof custom === "string" && custom.trim().length > 0 ? custom : node.name;
}

function unitTypeLabelOf(unit: OrgUnitNode): string {
  switch (unit.unitType) {
    case "pilar":
      return "Pimpinan kabinet";
    case "eksekutor":
      return "Eksekutor tata kelola";
    case "kemenkoan":
      return "Kemenkoan";
    case "kementerian":
      return "Kementerian";
    default:
      return "Unit organisasi";
  }
}

function MemberSummary({
  unit,
  compact,
}: {
  unit: OrgUnitNode;
  compact?: boolean;
}) {
  const members = unit.members ?? [];
  if (members.length === 0) {
    return (
      <p className="mt-2 text-xs text-[var(--cabinet-text-subtle)]">
        Fungsionaris belum diisi
      </p>
    );
  }

  return (
    <ul className={compact ? "mt-2 space-y-1" : "mt-2.5 space-y-1.5"}>
      {members.map((m) => (
        <li key={m.id} className="text-xs leading-snug">
          <span className="font-semibold text-[var(--cabinet-primary)]">{m.roleTitle}:</span>{" "}
          <span className="text-[var(--cabinet-text)]">{m.fullName}</span>
        </li>
      ))}
    </ul>
  );
}

function HierarchyDetailModal({
  selection,
  isClosing,
  onRequestClose,
  onSelectUnit,
}: {
  selection: PopupSelection;
  isClosing: boolean;
  onRequestClose: () => void;
  onSelectUnit?: (unit: OrgUnitNode) => void;
}) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onRequestClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onRequestClose]);

  const unit = selection.unit;
  const relatedLinks = Array.isArray(unit.extraMeta?.relatedLinks)
    ? unit.extraMeta.relatedLinks
    : [];

  const handleOpenUnitPage = () => {
    if (onSelectUnit) {
      onSelectUnit(unit);
    } else {
      onRequestClose();
    }
  };

  return createPortal(
    <div
      data-closing={isClosing ? "true" : "false"}
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onRequestClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="org-popup-title"
        data-closing={isClosing ? "true" : "false"}
        onClick={(e) => e.stopPropagation()}
        className="modal-card relative max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[var(--cabinet-border)] bg-white p-6 text-left shadow-xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--cabinet-primary)]">
              {selection.kind === "member" ? selection.member.roleTitle : unitTypeLabelOf(unit)}
            </p>
            <h3
              id="org-popup-title"
              className="mt-1.5 font-display text-2xl font-normal leading-snug text-[var(--cabinet-text)] sm:text-3xl"
            >
              {selection.kind === "member" ? selection.member.fullName : unit.name}
            </h3>
            {selection.kind === "member" && (
              <p className="mt-1 text-xs font-medium text-[var(--cabinet-text-subtle)]">
                {unit.name}
              </p>
            )}
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onRequestClose}
            aria-label="Tutup jendela tupoksi"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--cabinet-border)] bg-[var(--cabinet-surface-muted)] text-[var(--cabinet-text)] hover:border-[var(--cabinet-primary)] hover:bg-[var(--cabinet-primary)] hover:text-white"
          >
            <svg
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
              className="h-4 w-4"
            >
              <path
                d="M5 5L15 15M15 5L5 15"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="mt-6 space-y-5 border-t border-[var(--cabinet-border)] pt-5">
          {selection.kind === "member" ? (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--cabinet-text-subtle)]">
                Tupoksi
              </h4>
              {selection.member.duties.length > 0 ? (
                <ol className="mt-3 space-y-2.5">
                  {selection.member.duties.map((duty, idx) => (
                    <li
                      key={idx}
                      style={{ "--item-index": idx } as CSSProperties}
                      className="modal-item-enter flex items-start gap-3 rounded-2xl border border-[var(--cabinet-border)] bg-[var(--cabinet-surface-muted)] p-3.5 text-sm leading-relaxed text-[var(--cabinet-text)]"
                    >
                      <span className="mt-0.5 text-xs font-bold tabular-nums text-[var(--cabinet-primary)]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span>{duty}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-3 rounded-2xl border border-dashed border-[var(--cabinet-border-strong)] bg-[var(--cabinet-surface-muted)] p-4 text-sm text-[var(--cabinet-text-muted)]">
                  Tupoksi belum dimasukkan melalui panel admin.
                </p>
              )}
            </div>
          ) : (
            <>
              {unit.description && (
                <p className="text-sm leading-relaxed text-[var(--cabinet-text-muted)]">
                  {unit.description}
                </p>
              )}

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--cabinet-text-subtle)]">
                  Fungsionaris &amp; tupoksi
                </h4>
                {unit.members && unit.members.length > 0 ? (
                  <div className="mt-3 space-y-3">
                    {[...unit.members]
                      .sort((a, b) => a.sortOrder - b.sortOrder)
                      .map((m, idx) => (
                        <div
                          key={m.id}
                          style={{ "--item-index": idx } as CSSProperties}
                          className="modal-item-enter rounded-2xl border border-[var(--cabinet-border)] bg-[var(--cabinet-surface-muted)] p-4"
                        >
                          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--cabinet-primary)]">
                            {m.roleTitle}
                          </p>
                          <p className="mt-0.5 text-base font-semibold text-[var(--cabinet-text)]">
                            {m.fullName}
                          </p>
                          {m.duties.length > 0 && (
                            <ul className="mt-2 list-disc space-y-1 pl-4 text-sm leading-relaxed text-[var(--cabinet-text-muted)]">
                              {m.duties.map((duty, i) => (
                                <li key={i}>{duty}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                  </div>
                ) : (
                  <p className="mt-3 rounded-2xl border border-dashed border-[var(--cabinet-border-strong)] bg-[var(--cabinet-surface-muted)] p-4 text-sm leading-relaxed text-[var(--cabinet-text-muted)]">
                    Daftar fungsionaris dan tupoksi untuk unit ini belum diisi. Data dapat
                    ditambahkan melalui panel admin setelah kepengurusan ditetapkan.
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--cabinet-border)] pt-5">
          {onSelectUnit ? (
            <button
              type="button"
              onClick={handleOpenUnitPage}
              className="btn-lift inline-flex min-h-[44px] items-center rounded-full bg-[var(--cabinet-primary)] px-5 text-xs font-semibold text-white hover:bg-[var(--cabinet-primary-hover)]"
            >
              Buka rincian unit
            </button>
          ) : (
            <Link
              href={`/struktur/${unit.slug}`}
              onClick={onRequestClose}
              className="btn-lift inline-flex min-h-[44px] items-center rounded-full bg-[var(--cabinet-primary)] px-5 text-xs font-semibold text-white hover:bg-[var(--cabinet-primary-hover)]"
            >
              Buka halaman unit
            </Link>
          )}
          {relatedLinks.map((link) => (
            <Link
              key={`${unit.slug}-${link.href}`}
              href={link.href}
              onClick={onRequestClose}
              className="btn-lift inline-flex min-h-[44px] items-center rounded-full border border-[var(--cabinet-border-strong)] bg-white px-4 text-xs font-semibold text-[var(--cabinet-text)] hover:border-[var(--cabinet-primary)] hover:text-[var(--cabinet-primary)]"
            >
              {link.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={onRequestClose}
            className="btn-lift ml-auto inline-flex min-h-[44px] items-center rounded-full border border-[var(--cabinet-border)] bg-[var(--cabinet-surface-muted)] px-4 text-xs font-semibold text-[var(--cabinet-text)] hover:border-[var(--cabinet-border-strong)]"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

const UNIFIED_PILLAR_CARD_CLASS =
  "card-lift w-full max-w-sm rounded-2xl border border-[var(--cabinet-border)] bg-[var(--cabinet-surface-muted)] p-4 text-center hover:border-[var(--cabinet-primary)] hover:bg-[var(--cabinet-canvas)]";

export function OrgHierarchyTree({
  tree,
  onSelectUnit,
}: {
  tree: OrgUnitNode[];
  onSelectUnit?: (unit: OrgUnitNode) => void;
}) {
  const [selection, setSelection] = useState<PopupSelection | null>(null);
  const [isClosing, setIsClosing] = useState(false);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const openSelection = (next: PopupSelection, trigger: HTMLButtonElement) => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    lastTriggerRef.current = trigger;
    setIsClosing(false);
    setSelection(next);
  };

  const requestClose = useCallback(() => {
    if (closeTimerRef.current !== null) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setSelection(null);
      setIsClosing(false);
      lastTriggerRef.current?.focus();
      return;
    }
    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      setSelection(null);
      setIsClosing(false);
      closeTimerRef.current = null;
      lastTriggerRef.current?.focus();
    }, 190);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const pilarUnits = collectUnitsByType(tree, "pilar");
  const eksekutorUnits = collectUnitsByType(tree, "eksekutor");
  const kemenkoanUnits = collectUnitsByType(tree, "kemenkoan");
  const mainPilar = pilarUnits[0] ?? null;
  const pilarMembers = [...(mainPilar?.members ?? [])].sort((a, b) => a.sortOrder - b.sortOrder);

  if (tree.length === 0) {
    return (
      <section className="rounded-3xl border border-dashed border-[var(--cabinet-border-strong)] bg-[var(--cabinet-surface-muted)] p-8 text-center">
        <p className="text-sm text-[var(--cabinet-text-muted)]">
          Belum ada data pohon hierarki organisasi untuk kabinet aktif.
        </p>
      </section>
    );
  }

  return (
    <>
      <div
        className="rounded-3xl border border-[var(--cabinet-border)] bg-white p-5 sm:p-8"
        aria-label="Pohon hierarki fungsionaris"
      >
        <div className="flex flex-col items-center">
          {/* Vertical executive cascade with unified card framing */}
          {mainPilar && pilarMembers.length > 0 ? (
            <ol className="flex w-full max-w-md flex-col items-center">
              {pilarMembers.map((member, idx) => (
                <li key={member.id} className="flex w-full flex-col items-center">
                  {idx > 0 && (
                    <span
                      aria-hidden="true"
                      className="h-6 w-0.5 bg-[var(--cabinet-primary)]"
                    />
                  )}
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={(e) =>
                      openSelection({ kind: "member", unit: mainPilar, member }, e.currentTarget)
                    }
                    className={UNIFIED_PILLAR_CARD_CLASS}
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--cabinet-primary)]">
                      {member.roleTitle}
                    </p>
                    <p className="mt-1 text-base font-semibold text-[var(--cabinet-text)]">
                      {member.fullName}
                    </p>
                  </button>
                </li>
              ))}
            </ol>
          ) : mainPilar ? (
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={(e) => openSelection({ kind: "unit", unit: mainPilar }, e.currentTarget)}
              className={UNIFIED_PILLAR_CARD_CLASS}
            >
              <p className="text-base font-semibold text-[var(--cabinet-text)]">
                {mainPilar.name}
              </p>
              <p className="mt-1 text-xs text-[var(--cabinet-text-subtle)]">
                Fungsionaris belum diisi di panel admin.
              </p>
            </button>
          ) : null}

          {(eksekutorUnits.length > 0 || kemenkoanUnits.length > 0) && (
            <span
              aria-hidden="true"
              className="h-7 w-0.5 bg-[var(--cabinet-primary)]"
            />
          )}

          {eksekutorUnits.length > 0 && (
            <div className="relative w-full">
              <p className="mb-3 text-center text-xs font-semibold text-[var(--cabinet-text-subtle)]">
                Eksekutor tata kelola ({eksekutorUnits.length})
              </p>
              <div className="relative lg:pt-4">
                {eksekutorUnits.length === 4 && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none hidden lg:absolute lg:top-0 lg:right-[calc(12.5%-0.375rem)] lg:left-[calc(12.5%-0.375rem)] lg:block lg:h-0.5 lg:bg-[var(--cabinet-border-strong)]"
                  />
                )}
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
                  {eksekutorUnits.map((unit) => (
                    <li key={unit.id} className="relative lg:pt-4">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none hidden lg:absolute lg:top-[-16px] lg:left-1/2 lg:block lg:h-8 lg:w-0.5 lg:-translate-x-1/2 lg:bg-[var(--cabinet-border-strong)]"
                      />
                      <button
                        type="button"
                        aria-haspopup="dialog"
                        onClick={(e) =>
                          openSelection({ kind: "unit", unit }, e.currentTarget)
                        }
                        className="card-lift flex h-full min-h-[44px] w-full flex-col justify-between rounded-2xl border border-[var(--cabinet-border)] bg-[var(--cabinet-surface-muted)] p-4 text-left hover:border-[var(--cabinet-primary)] hover:bg-[var(--cabinet-canvas)]"
                      >
                        <div>
                          <p className="text-sm font-bold text-[var(--cabinet-text)]">
                            {unit.name}
                          </p>
                          {unit.description && (
                            <p className="mt-1 text-xs leading-relaxed text-[var(--cabinet-text-muted)]">
                              {unit.description}
                            </p>
                          )}
                        </div>
                        <MemberSummary unit={unit} compact />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {kemenkoanUnits.length > 0 && (
            <span
              aria-hidden="true"
              className="h-7 w-0.5 bg-[var(--cabinet-primary)]"
            />
          )}

          {kemenkoanUnits.length > 0 && (
            <div className="relative w-full">
              <p className="mb-3 text-center text-xs font-semibold text-[var(--cabinet-text-subtle)]">
                {kemenkoanUnits.length} kemenkoan dan{" "}
                {kemenkoanUnits.reduce((sum, k) => sum + k.children.length, 0)} kementerian
              </p>
              <div className="relative lg:pt-4">
                {kemenkoanUnits.length === 3 && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none hidden lg:absolute lg:top-0 lg:right-[calc(16.6667%-0.5rem)] lg:left-[calc(16.6667%-0.5rem)] lg:block lg:h-0.5 lg:bg-[var(--cabinet-primary)]"
                  />
                )}
                <ul
                  className={
                    kemenkoanUnits.length === 2
                      ? "grid grid-cols-1 gap-6 md:grid-cols-2"
                      : "grid grid-cols-1 gap-6 lg:grid-cols-3"
                  }
                >
                  {kemenkoanUnits.map((kem) => (
                    <li key={kem.id} className="relative flex flex-col lg:pt-4">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none hidden lg:absolute lg:top-[-16px] lg:left-1/2 lg:block lg:h-8 lg:w-0.5 lg:-translate-x-1/2 lg:bg-[var(--cabinet-primary)]"
                      />
                      <button
                        type="button"
                        aria-haspopup="dialog"
                        onClick={(e) =>
                          openSelection({ kind: "unit", unit: kem }, e.currentTarget)
                        }
                        className="card-lift min-h-[44px] w-full rounded-2xl border border-[var(--cabinet-border)] border-t-2 border-t-[var(--cabinet-primary)] bg-[var(--cabinet-surface-muted)] p-4 text-left hover:border-[var(--cabinet-primary)] hover:bg-[var(--cabinet-canvas)]"
                      >
                        <p className="font-display text-lg font-bold text-[var(--cabinet-text)]">
                          {shortLabelOf(kem)}
                        </p>
                        <MemberSummary unit={kem} compact />
                      </button>

                      {kem.children.length > 0 && (
                        <ul className="mt-3 space-y-2.5 border-l-2 border-[var(--cabinet-border-strong)] pl-4">
                          {kem.children.map((child) => (
                            <li key={child.id} className="relative">
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute top-6 -left-4 h-0.5 w-4 bg-[var(--cabinet-border-strong)]"
                              />
                              <button
                                type="button"
                                aria-haspopup="dialog"
                                onClick={(e) =>
                                  openSelection({ kind: "unit", unit: child }, e.currentTarget)
                                }
                                className="card-lift min-h-[44px] w-full rounded-2xl border border-[var(--cabinet-border)] bg-white p-3.5 text-left hover:border-[var(--cabinet-primary)] hover:bg-[var(--cabinet-canvas)]"
                              >
                                <p className="text-sm font-bold text-[var(--cabinet-text)]">
                                  {child.name}
                                </p>
                                <MemberSummary unit={child} compact />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>

      {selection && (
        <HierarchyDetailModal
          selection={selection}
          isClosing={isClosing}
          onRequestClose={requestClose}
          onSelectUnit={
            onSelectUnit
              ? (unit) => {
                  if (closeTimerRef.current !== null) {
                    window.clearTimeout(closeTimerRef.current);
                    closeTimerRef.current = null;
                  }
                  setSelection(null);
                  setIsClosing(false);
                  onSelectUnit(unit);
                }
              : undefined
          }
        />
      )}
    </>
  );
}
