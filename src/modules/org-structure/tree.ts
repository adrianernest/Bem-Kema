export interface RelatedModuleLink {
  label: string;
  href: string;
}

export interface OrgUnitExtraMeta {
  shortLabel?: string;
  relatedLinks?: RelatedModuleLink[];
  [key: string]: unknown;
}

export interface FlatOrgUnit {
  id: string;
  parentId: string | null;
  slug: string;
  name: string;
  unitType: "pilar" | "eksekutor" | "kemenkoan" | "kementerian" | "biro";
  tierLevel: number;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  extraMeta?: OrgUnitExtraMeta;
  members?: {
    id: string;
    fullName: string;
    roleTitle: string;
    duties: string[];
    sortOrder: number;
  }[];
}

export interface OrgUnitNode extends FlatOrgUnit {
  children: OrgUnitNode[];
}

export function buildOrgTree(units: FlatOrgUnit[]): OrgUnitNode[] {
  const map = new Map<string, OrgUnitNode>();
  for (const unit of units) {
    map.set(unit.id, { ...unit, children: [] });
  }

  const roots: OrgUnitNode[] = [];
  for (const node of map.values()) {
    if (node.parentId && map.has(node.parentId)) {
      map.get(node.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  const sortRecursive = (nodes: OrgUnitNode[]) => {
    nodes.sort((a, b) => a.tierLevel - b.tierLevel || a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
    for (const node of nodes) {
      if (node.children.length > 0) sortRecursive(node.children);
    }
  };
  sortRecursive(roots);
  return roots;
}

/**
 * Prevents circular parent_id assignments before writing to PostgreSQL.
 */
export function wouldCreateCycle(
  units: Pick<FlatOrgUnit, "id" | "parentId">[],
  unitId: string,
  newParentId: string | null,
): boolean {
  if (newParentId === null) return false;
  if (newParentId === unitId) return true;

  const parentById = new Map<string, string | null>();
  for (const unit of units) {
    parentById.set(unit.id, unit.parentId);
  }

  let cursor: string | null | undefined = newParentId;
  const visited = new Set<string>();
  while (cursor) {
    if (cursor === unitId) return true;
    if (visited.has(cursor)) return true;
    visited.add(cursor);
    cursor = parentById.get(cursor) ?? null;
  }
  return false;
}

export function findUnitBySlug(units: OrgUnitNode[], slug: string): OrgUnitNode | null {
  for (const node of units) {
    if (node.slug === slug) return node;
    const found = findUnitBySlug(node.children, slug);
    if (found) return found;
  }
  return null;
}

export function collectUnitsByType(
  units: OrgUnitNode[],
  unitType: FlatOrgUnit["unitType"],
): OrgUnitNode[] {
  const result: OrgUnitNode[] = [];
  for (const node of units) {
    if (node.unitType === unitType) {
      result.push(node);
    }
    if (node.children.length > 0) {
      result.push(...collectUnitsByType(node.children, unitType));
    }
  }
  return result;
}

export interface StrukturTabSelection {
  topTab: string; // "semua" | "pilar-tata-kelola" | <kemenkoan.slug>
  subTab: string; // "ringkasan" | <kementerian.slug>
}

export const TAB_ALL = "semua";
export const TAB_TREE = "pohon-hierarki";
export const TAB_GOVERNANCE = "pilar-tata-kelola";
export const SUBTAB_OVERVIEW = "ringkasan";

/**
 * Resolves a deep-link `/struktur/[slug]` to its matching Kemenkoan + Kementerian tab pair.
 */
export function resolveStrukturTabSelection(
  tree: OrgUnitNode[],
  initialSlug?: string,
): StrukturTabSelection {
  if (!initialSlug) {
    return { topTab: TAB_ALL, subTab: SUBTAB_OVERVIEW };
  }

  const kemenkoans = collectUnitsByType(tree, "kemenkoan");
  for (const kem of kemenkoans) {
    if (kem.slug === initialSlug) {
      return { topTab: kem.slug, subTab: SUBTAB_OVERVIEW };
    }
    const matchingChild = kem.children.find((child) => child.slug === initialSlug);
    if (matchingChild) {
      return { topTab: kem.slug, subTab: matchingChild.slug };
    }
  }

  const target = findUnitBySlug(tree, initialSlug);
  if (target && (target.unitType === "pilar" || target.unitType === "eksekutor")) {
    return { topTab: TAB_GOVERNANCE, subTab: SUBTAB_OVERVIEW };
  }

  return { topTab: TAB_ALL, subTab: SUBTAB_OVERVIEW };
}
