export type RoleKey =
  | "superadmin"
  | "pilar_3"
  | "tata_kelola"
  | "menko"
  | "operator_kementerian"
  | "ormawa_rep";

export type Permission =
  | "cabinet:manage"
  | "theme:manage"
  | "feature_flags:manage"
  | "org_tree:manage"
  | "pages:manage"
  | "tickets:moderate"
  | "events:create"
  | "events:manage_calendar"
  | "clinic:review"
  | "briefs:author"
  | "briefs:approve_3pilar"
  | "reports:publish"
  | "kpi:update"
  | "audit:read";

export interface ScopedRole {
  roleKey: RoleKey;
  cabinetId: string;
  orgUnitId: string | null;
}

const ROLE_PERMISSIONS: Record<RoleKey, readonly Permission[]> = {
  superadmin: [
    "cabinet:manage",
    "theme:manage",
    "feature_flags:manage",
    "org_tree:manage",
    "pages:manage",
    "tickets:moderate",
    "events:create",
    "events:manage_calendar",
    "clinic:review",
    "briefs:author",
    "briefs:approve_3pilar",
    "reports:publish",
    "kpi:update",
    "audit:read",
  ],
  pilar_3: [
    "org_tree:manage",
    "pages:manage",
    "tickets:moderate",
    "events:manage_calendar",
    "briefs:approve_3pilar",
    "reports:publish",
    "kpi:update",
    "audit:read",
  ],
  tata_kelola: [
    "events:manage_calendar",
    "clinic:review",
    "reports:publish",
    "kpi:update",
    "audit:read",
  ],
  menko: [
    "pages:manage",
    "tickets:moderate",
    "briefs:author",
    "kpi:update",
  ],
  operator_kementerian: [
    "pages:manage",
    "tickets:moderate",
    "clinic:review",
    "briefs:author",
    "kpi:update",
  ],
  ormawa_rep: ["events:create"],
};

export function hasPermission(
  roles: ScopedRole[],
  cabinetId: string,
  permission: Permission,
  targetOrgUnitId?: string | null,
): boolean {
  return roles.some((role) => {
    if (role.cabinetId !== cabinetId) return false;
    const allowed = ROLE_PERMISSIONS[role.roleKey];
    if (!allowed.includes(permission)) return false;

    // Cabinet-wide roles or unconstrained assignments match any unit.
    if (role.roleKey === "superadmin" || role.roleKey === "pilar_3" || role.orgUnitId === null) {
      return true;
    }

    if (!targetOrgUnitId) return false;
    return role.orgUnitId === targetOrgUnitId;
  });
}
