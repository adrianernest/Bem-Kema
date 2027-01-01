import { and, asc, eq } from "drizzle-orm";
import {
  cabinets,
  featureModules,
  getDb,
  members,
  orgUnits,
  pages,
  type ThemeTokens,
} from "@/db";
import { buildBaselineOrgTree } from "@/modules/org-structure/baseline-data";
import { buildOrgTree, type OrgUnitExtraMeta, type OrgUnitNode } from "@/modules/org-structure/tree";
import { SATYA_PRAKARSA_THEME } from "./theme";

export interface ActiveCabinetContext {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  periodYear: number;
  themeTokens: ThemeTokens;
  enabledModules: { moduleKey: string; displayName: string; routePrefix: string; isEnabled: boolean }[];
  source: "database" | "fallback";
}

export const FALLBACK_CABINET: ActiveCabinetContext = {
  id: "fallback-satya-prakarsa-2027",
  slug: "satya-prakarsa-2027",
  name: "Kabinet Satya Prakarsa",
  tagline: "Langkah Pasti, Dampak Berarti.",
  periodYear: 2027,
  themeTokens: SATYA_PRAKARSA_THEME,
  enabledModules: [
    { moduleKey: "satya_kawal", displayName: "Satya Kawal", routePrefix: "/satya-kawal", isEnabled: true },
    { moduleKey: "prakarsa_temu", displayName: "Prakarsa Temu", routePrefix: "/prakarsa-temu", isEnabled: true },
    { moduleKey: "satya_report", displayName: "Satya Report", routePrefix: "/satya-report", isEnabled: true },
    { moduleKey: "adkastrat_kajian", displayName: "Hub Kajian & Aksi", routePrefix: "/kajian", isEnabled: true },
  ],
  source: "fallback",
};

export async function getActiveCabinet(requestedSlug?: string): Promise<ActiveCabinetContext> {
  if (!process.env.DATABASE_URL) {
    return FALLBACK_CABINET;
  }

  try {
    const db = getDb();
    const [cab] = requestedSlug
      ? await db.select().from(cabinets).where(eq(cabinets.slug, requestedSlug))
      : await db.select().from(cabinets).where(eq(cabinets.isActive, true));

    if (!cab) return FALLBACK_CABINET;

    const mods = await db
      .select({
        moduleKey: featureModules.moduleKey,
        displayName: featureModules.displayName,
        routePrefix: featureModules.routePrefix,
        isEnabled: featureModules.isEnabled,
      })
      .from(featureModules)
      .where(eq(featureModules.cabinetId, cab.id));

    return {
      id: cab.id,
      slug: cab.slug,
      name: cab.name,
      tagline: cab.tagline ?? "",
      periodYear: cab.periodYear,
      themeTokens: { ...SATYA_PRAKARSA_THEME, ...cab.themeTokens },
      enabledModules: mods,
      source: "database",
    };
  } catch {
    return FALLBACK_CABINET;
  }
}

export async function getOrgTreeForCabinet(
  cabinetId: string,
): Promise<{ tree: OrgUnitNode[]; source: "database" | "fallback" }> {
  if (!process.env.DATABASE_URL || cabinetId.startsWith("fallback-")) {
    return { tree: buildBaselineOrgTree(), source: "fallback" };
  }

  try {
    const db = getDb();
    const units = await db
      .select()
      .from(orgUnits)
      .where(and(eq(orgUnits.cabinetId, cabinetId), eq(orgUnits.isActive, true)))
      .orderBy(asc(orgUnits.tierLevel), asc(orgUnits.sortOrder));

    if (units.length === 0) {
      return { tree: [], source: "database" };
    }

    const memberRows = await db
      .select()
      .from(members)
      .where(eq(members.isActive, true))
      .orderBy(asc(members.sortOrder));

    const membersByUnit = new Map<string, typeof memberRows>();
    for (const m of memberRows) {
      const list = membersByUnit.get(m.orgUnitId) ?? [];
      list.push(m);
      membersByUnit.set(m.orgUnitId, list);
    }

    return {
      source: "database",
      tree: buildOrgTree(
        units.map((u) => ({
          id: u.id,
          parentId: u.parentId,
          slug: u.slug,
          name: u.name,
          unitType: u.unitType,
          tierLevel: u.tierLevel,
          description: u.description,
          sortOrder: u.sortOrder,
          isActive: u.isActive,
          extraMeta: u.extraMeta as OrgUnitExtraMeta,
          members: (membersByUnit.get(u.id) ?? []).map((m) => ({
            id: m.id,
            fullName: m.fullName,
            roleTitle: m.roleTitle,
            duties: m.duties,
            sortOrder: m.sortOrder,
          })),
        })),
      ),
    };
  } catch {
    return { tree: buildBaselineOrgTree(), source: "fallback" };
  }
}

export async function getPublishedPageBlocks(cabinetId: string, slug: string) {
  if (!process.env.DATABASE_URL || cabinetId.startsWith("fallback-")) {
    return null;
  }
  const db = getDb();
  const [page] = await db
    .select()
    .from(pages)
    .where(
      and(
        eq(pages.cabinetId, cabinetId),
        eq(pages.slug, slug),
        eq(pages.status, "published"),
      ),
    );
  return page ?? null;
}

export function isModuleEnabled(
  cabinet: ActiveCabinetContext,
  moduleKey: string,
): boolean {
  const mod = cabinet.enabledModules.find((m) => m.moduleKey === moduleKey);
  return mod ? mod.isEnabled : false;
}
