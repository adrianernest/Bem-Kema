import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { decryptReporterContact, encryptReporterContact } from "@/lib/crypto";
import { hasPermission } from "@/lib/rbac";
import {
  assertWcagSafeTheme,
  contrastRatio,
  SATYA_PRAKARSA_THEME,
} from "@/modules/cabinet/theme";
import {
  getRegisteredBlockTypes,
  validateBlocksSafely,
} from "@/modules/cms-blocks/registry";
import { buildBaselineOrgTree } from "@/modules/org-structure/baseline-data";
import {
  buildOrgTree,
  collectUnitsByType,
  resolveStrukturTabSelection,
  SUBTAB_OVERVIEW,
  TAB_ALL,
  TAB_GOVERNANCE,
  wouldCreateCycle,
} from "@/modules/org-structure/tree";
import {
  computeAttendancePct,
  findVenueConflicts,
} from "@/modules/prakarsa-temu/conflict";
import {
  canTransitionTicket,
  computeSlaDueAt,
  createTicketSchema,
  generateTicketCode,
  isPpksReferralCategory,
  isTicketSlaBreached,
} from "@/modules/satya-kawal/sla";

describe("Theme WCAG contrast audit", () => {
  it("matches exact contrast ratios for Kabinet Satya Prakarsa palette", () => {
    expect(contrastRatio("#9F1521", "#FFFFFF")).toBe(8.07);
    expect(contrastRatio("#CBD5E1", "#FFFFFF")).toBe(1.48);
    expect(contrastRatio("#CBD5E1", "#0F172A")).toBe(12.02);
    expect(contrastRatio("#9F1521", "#CBD5E1")).toBe(5.43);

    const audit = assertWcagSafeTheme(SATYA_PRAKARSA_THEME);
    expect(audit.ok).toBe(true);
    expect(audit.warnings.some((w) => w.includes("never text"))).toBe(true);
  });
});

describe("BlockRegistry validation", () => {
  it("registers all 11 core blocks from the PRD", () => {
    expect(getRegisteredBlockTypes()).toHaveLength(11);
  });

  it("validates valid blocks and isolates invalid ones safely", () => {
    const report = validateBlocksSafely([
      {
        id: "hero-1",
        type: "Hero",
        version: 1,
        data: {
          title: "Langkah Pasti, Dampak Berarti.",
          primaryCta: { label: "Kawal", href: "/satya-kawal" },
        },
      },
      {
        id: "bad-cta",
        type: "Hero",
        version: 1,
        data: {
          title: "Unsafe Link",
          primaryCta: { label: "XSS", href: "javascript:alert(1)" },
        },
      },
      { id: "unknown-1", type: "DoesNotExist", data: {} },
    ]);

    expect(report.validBlocks).toHaveLength(1);
    expect(report.errors).toHaveLength(2);
  });
});

describe("Org tree hierarchy and cycle guard", () => {
  it("builds nested tree and rejects circular parent assignments", () => {
    const flat = [
      { id: "p1", parentId: null, slug: "pilar", name: "3 Pilar", unitType: "pilar" as const, tierLevel: 1, description: null, sortOrder: 1, isActive: true },
      { id: "k1", parentId: "p1", slug: "respub", name: "Respub", unitType: "kemenkoan" as const, tierLevel: 3, description: null, sortOrder: 1, isActive: true },
      { id: "m1", parentId: "k1", slug: "adkastrat", name: "Adkastrat", unitType: "kementerian" as const, tierLevel: 4, description: null, sortOrder: 1, isActive: true },
    ];

    const tree = buildOrgTree(flat);
    expect(tree).toHaveLength(1);
    expect(tree[0]?.children[0]?.children[0]?.slug).toBe("adkastrat");

    expect(wouldCreateCycle(flat, "p1", "m1")).toBe(true);
    expect(wouldCreateCycle(flat, "p1", "p1")).toBe(true);
    expect(wouldCreateCycle(flat, "m1", "p1")).toBe(false);
    expect(wouldCreateCycle(flat, "k1", null)).toBe(false);
  });

  it("builds the Satya Prakarsa 2027 baseline tree and resolves Kemenkoan/Kementerian tabs", () => {
    const tree = buildBaselineOrgTree();
    const kemenkoans = collectUnitsByType(tree, "kemenkoan");
    const kementerians = collectUnitsByType(tree, "kementerian");
    const eksekutors = collectUnitsByType(tree, "eksekutor");

    expect(kemenkoans).toHaveLength(3);
    expect(kementerians).toHaveLength(8);
    expect(eksekutors).toHaveLength(4);

    expect(resolveStrukturTabSelection(tree)).toEqual({
      topTab: TAB_ALL,
      subTab: SUBTAB_OVERVIEW,
    });
    expect(resolveStrukturTabSelection(tree, "kemenkoan-relasi-publik")).toEqual({
      topTab: "kemenkoan-relasi-publik",
      subTab: SUBTAB_OVERVIEW,
    });
    expect(resolveStrukturTabSelection(tree, "kementerian-adkastrat")).toEqual({
      topTab: "kemenkoan-relasi-publik",
      subTab: "kementerian-adkastrat",
    });
    expect(resolveStrukturTabSelection(tree, "bendahara-umum")).toEqual({
      topTab: TAB_GOVERNANCE,
      subTab: SUBTAB_OVERVIEW,
    });
  });
});

describe("Reporter contact AES-256-GCM encryption", () => {
  it("round-trips encrypted contact and rejects tampering", () => {
    const key = randomBytes(32);
    const { envelope, keyVersion } = encryptReporterContact("081234567890", {
      version: "v1",
      key,
    });
    expect(keyVersion).toBe("v1");
    expect(envelope.startsWith("v1:")).toBe(true);
    expect(envelope).not.toContain("081234567890");

    const decrypted = decryptReporterContact(envelope, () => key);
    expect(decrypted).toBe("081234567890");

    const tampered = `${envelope.slice(0, -2)}AA`;
    expect(() => decryptReporterContact(tampered, () => key)).toThrow();
  });
});

describe("Satya Kawal SLA, schema & PPKS guard", () => {
  it("computes 72h SLA and detects breaches", () => {
    const start = new Date("2027-01-01T00:00:00.000Z");
    const due = computeSlaDueAt(start);
    expect(due.toISOString()).toBe("2027-01-04T00:00:00.000Z");
    expect(isTicketSlaBreached(due, new Date("2027-01-03T23:59:59.000Z"))).toBe(false);
    expect(isTicketSlaBreached(due, new Date("2027-01-04T00:00:01.000Z"))).toBe(true);
    expect(generateTicketCode(2027)).toMatch(/^SK-2027-\d{4}$/);
  });

  it("enforces reporterContact for non-anonymous submissions and status transitions", () => {
    const invalid = createTicketSchema.safeParse({
      category: "fasilitas_lahan_baru",
      title: "Lampu ruang kelas mati",
      description: "Lampu di gedung utama lantai dua sudah mati sejak minggu lalu.",
      isAnonymous: false,
    });
    expect(invalid.success).toBe(false);
    expect(isPpksReferralCategory("rujukan_satgas_ppks")).toBe(true);
    expect(canTransitionTicket("received", "field_verification")).toBe(true);
    expect(canTransitionTicket("resolved", "received")).toBe(false);
  });
});

describe("Prakarsa Temu conflict & attendance helpers", () => {
  it("detects overlapping venue windows while ignoring cancelled or adjacent events", () => {
    const existing = [
      {
        id: "e1",
        title: "Forum A",
        venueId: "v1",
        startAt: new Date("2027-02-10T09:00:00Z"),
        endAt: new Date("2027-02-10T11:00:00Z"),
        status: "scheduled",
      },
      {
        id: "e2",
        title: "Cancelled B",
        venueId: "v1",
        startAt: new Date("2027-02-10T11:00:00Z"),
        endAt: new Date("2027-02-10T13:00:00Z"),
        status: "cancelled",
      },
    ];

    expect(
      findVenueConflicts(
        {
          venueId: "v1",
          startAt: new Date("2027-02-10T10:30:00Z"),
          endAt: new Date("2027-02-10T12:00:00Z"),
        },
        existing,
      ),
    ).toHaveLength(1);

    expect(
      findVenueConflicts(
        {
          venueId: "v1",
          startAt: new Date("2027-02-10T11:00:00Z"),
          endAt: new Date("2027-02-10T12:00:00Z"),
        },
        existing,
      ),
    ).toHaveLength(0);

    expect(computeAttendancePct(20, 17)).toBe(85);
  });
});

describe("Scoped RBAC permissions", () => {
  it("restricts operator_kementerian to assigned orgUnitId and grants pilar_3 approval gate", () => {
    const roles = [
      { roleKey: "operator_kementerian" as const, cabinetId: "cab1", orgUnitId: "adkastrat" },
      { roleKey: "pilar_3" as const, cabinetId: "cab1", orgUnitId: null },
    ];

    expect(hasPermission(roles, "cab1", "tickets:moderate", "adkastrat")).toBe(true);
    expect(hasPermission(roles, "cab1", "tickets:moderate", "ekraf")).toBe(true); // via pilar_3
    expect(
      hasPermission(
        [{ roleKey: "operator_kementerian", cabinetId: "cab1", orgUnitId: "adkastrat" }],
        "cab1",
        "tickets:moderate",
        "ekraf",
      ),
    ).toBe(false);
    expect(hasPermission(roles, "cab1", "briefs:approve_3pilar")).toBe(true);
    expect(hasPermission(roles, "cab2", "briefs:approve_3pilar")).toBe(false);
  });
});
