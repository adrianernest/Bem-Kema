import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  doublePrecision,
  foreignKey,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export interface ThemeTokens {
  primary: string;
  primaryForeground: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  darkSurface: string;
  darkText: string;
  logoUrl?: string;
}

export interface CabinetPhilosophy {
  meaning: { name: string; description: string }[];
  relayNote: string;
  logoElements: {
    id: string;
    title: string;
    description: string;
    hotspot: { x: number; y: number };
  }[];
  urgencies: {
    id: string;
    title: string;
    summary: string;
    category: string;
  }[];
  vision: string;
  missions: { number: number; title: string; description: string; kpiCode?: string }[];
}

export interface CmsBlockRecord {
  id: string;
  type: string;
  version: number;
  data: Record<string, unknown>;
}

export interface TicketAttachment {
  key: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
}

export interface AttendanceMeta {
  totalInvited?: number;
  totalAttended?: number;
  notes?: string;
}

export interface ClinicChecklistItem {
  item: string;
  passed: boolean;
  note?: string;
}

export interface ReportMetricsSnapshot {
  ticketsReceived: number;
  ticketsResolvedWithinSla: number;
  slaCompliancePct: number;
  prakarsaTemuCount: number;
  avgOrmawaAttendancePct: number;
  policyBriefsCount: number;
  policyBriefsAudiencedCount: number;
  budgetAllocatedIdr?: number;
  budgetSpentIdr?: number;
  unitHighlights?: { unitSlug: string; summary: string }[];
}

export const unitTypeEnum = pgEnum("unit_type", [
  "pilar",
  "eksekutor",
  "kemenkoan",
  "kementerian",
  "biro",
]);

export const pageStatusEnum = pgEnum("page_status", [
  "draft",
  "published",
  "archived",
]);

export const ticketStatusEnum = pgEnum("ticket_status", [
  "received",
  "field_verification",
  "study_escalation",
  "rectorate_audience",
  "resolved",
]);

export const eventTypeEnum = pgEnum("event_type", [
  "prakarsa_temu",
  "proker_ormawa",
  "klinik_lpj",
]);

export const eventStatusEnum = pgEnum("event_status", [
  "scheduled",
  "ongoing",
  "completed",
  "cancelled",
]);

export const rsvpStatusEnum = pgEnum("rsvp_status", [
  "rsvp",
  "attended",
  "absent",
]);

export const clinicDocumentTypeEnum = pgEnum("clinic_document_type", [
  "proposal",
  "lpj",
]);

export const clinicStatusEnum = pgEnum("clinic_status", [
  "submitted",
  "in_review",
  "revision_needed",
  "approved",
]);

export const bottleneckStatusEnum = pgEnum("bottleneck_status", [
  "open",
  "escalated",
  "resolved",
]);

export const briefScopeEnum = pgEnum("brief_scope", [
  "internal",
  "daerah",
  "nasional",
]);

export const briefStageEnum = pgEnum("brief_stage", [
  "kajian",
  "konsolidasi_banyumas_raya",
  "sikap_resmi",
  "aksi",
  "evaluasi",
]);

export const approvalStatusEnum = pgEnum("approval_status", [
  "pending",
  "approved",
  "revision",
]);

export const roadmapStatusEnum = pgEnum("roadmap_status", [
  "scheduled",
  "in_progress",
  "completed",
]);

export const roleKeyEnum = pgEnum("role_key", [
  "superadmin",
  "pilar_3",
  "tata_kelola",
  "menko",
  "operator_kementerian",
  "ormawa_rep",
]);

export const cabinets = pgTable(
  "cabinets",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    tagline: text("tagline"),
    periodYear: integer("period_year").notNull(),
    isActive: boolean("is_active").notNull().default(false),
    predecessorId: uuid("predecessor_id"),
    themeTokens: jsonb("theme_tokens").$type<ThemeTokens>().notNull().default(sql`'{}'::jsonb`),
    philosophy: jsonb("philosophy").$type<Partial<CabinetPhilosophy>>().notNull().default(sql`'{}'::jsonb`),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    foreignKey({
      columns: [t.predecessorId],
      foreignColumns: [t.id],
      name: "cabinets_predecessor_fk",
    }).onDelete("set null"),
    uniqueIndex("cabinets_single_active_idx")
      .on(t.isActive)
      .where(sql`${t.isActive} = true`),
  ],
);

export const featureModules = pgTable(
  "feature_modules",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    cabinetId: uuid("cabinet_id")
      .notNull()
      .references(() => cabinets.id, { onDelete: "cascade" }),
    moduleKey: text("module_key").notNull(),
    displayName: text("display_name").notNull(),
    isEnabled: boolean("is_enabled").notNull().default(false),
    routePrefix: text("route_prefix").notNull(),
    config: jsonb("config").$type<Record<string, unknown>>().notNull().default(sql`'{}'::jsonb`),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("feature_modules_cabinet_key_uidx").on(t.cabinetId, t.moduleKey),
  ],
);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  fullName: text("full_name").notNull(),
  authProviderId: text("auth_provider_id").unique(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// Self-referencing tree; cycle prevention runs in DB trigger and app layer.
export const orgUnits = pgTable(
  "org_units",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    cabinetId: uuid("cabinet_id")
      .notNull()
      .references(() => cabinets.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id"),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    unitType: unitTypeEnum("unit_type").notNull(),
    tierLevel: integer("tier_level").notNull(),
    description: text("description"),
    iconUrl: text("icon_url"),
    sortOrder: integer("sort_order").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    extraMeta: jsonb("extra_meta").$type<Record<string, unknown>>().notNull().default(sql`'{}'::jsonb`),
  },
  (t) => [
    foreignKey({
      columns: [t.parentId],
      foreignColumns: [t.id],
      name: "org_units_parent_fk",
    }).onDelete("set null"),
    uniqueIndex("org_units_cabinet_slug_uidx").on(t.cabinetId, t.slug),
    index("idx_org_units_cabinet_parent").on(t.cabinetId, t.parentId),
  ],
);

// Role scope binds to org_unit_id (null grants cabinet-wide scope).
export const roleAssignments = pgTable(
  "role_assignments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    cabinetId: uuid("cabinet_id")
      .notNull()
      .references(() => cabinets.id, { onDelete: "cascade" }),
    roleKey: roleKeyEnum("role_key").notNull(),
    orgUnitId: uuid("org_unit_id").references(() => orgUnits.id, {
      onDelete: "cascade",
    }),
    grantedBy: uuid("granted_by").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("idx_role_assignments_user_cabinet").on(t.userId, t.cabinetId),
    index("idx_role_assignments_unit").on(t.orgUnitId),
  ],
);

export const members = pgTable(
  "members",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orgUnitId: uuid("org_unit_id")
      .notNull()
      .references(() => orgUnits.id, { onDelete: "cascade" }),
    fullName: text("full_name").notNull(),
    roleTitle: text("role_title").notNull(),
    photoUrl: text("photo_url"),
    duties: jsonb("duties").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
    sortOrder: integer("sort_order").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
  },
  (t) => [index("idx_members_unit").on(t.orgUnitId)],
);

export const pages = pgTable(
  "pages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    cabinetId: uuid("cabinet_id")
      .notNull()
      .references(() => cabinets.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    blocks: jsonb("blocks").$type<CmsBlockRecord[]>().notNull().default(sql`'[]'::jsonb`),
    status: pageStatusEnum("status").notNull().default("draft"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("pages_cabinet_slug_uidx").on(t.cabinetId, t.slug),
    index("idx_pages_blocks_gin").using("gin", t.blocks),
  ],
);

export const advocacyTickets = pgTable(
  "advocacy_tickets",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    cabinetId: uuid("cabinet_id")
      .notNull()
      .references(() => cabinets.id, { onDelete: "restrict" }),
    ticketCode: text("ticket_code").notNull().unique(),
    category: text("category").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    isAnonymous: boolean("is_anonymous").notNull().default(true),
    // Envelope format: v1:<iv_base64>:<tag_base64>:<ciphertext_base64>
    reporterEnc: text("reporter_enc"),
    encKeyVersion: text("enc_key_version"),
    status: ticketStatusEnum("status").notNull().default("received"),
    slaDueAt: timestamp("sla_due_at", { withTimezone: true }).notNull(),
    firstRespAt: timestamp("first_resp_at", { withTimezone: true }),
    publicNote: text("public_note"),
    attachments: jsonb("attachments").$type<TicketAttachment[]>().notNull().default(sql`'[]'::jsonb`),
    customFields: jsonb("custom_fields").$type<Record<string, unknown>>().notNull().default(sql`'{}'::jsonb`),
    version: integer("version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("idx_tickets_status_sla").on(t.status, t.slaDueAt),
    index("idx_tickets_cabinet_category").on(t.cabinetId, t.category),
  ],
);

export const ticketEvents = pgTable(
  "ticket_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    ticketId: uuid("ticket_id")
      .notNull()
      .references(() => advocacyTickets.id, { onDelete: "cascade" }),
    fromStatus: ticketStatusEnum("from_status"),
    toStatus: ticketStatusEnum("to_status").notNull(),
    note: text("note"),
    isPublic: boolean("is_public").notNull().default(true),
    actorId: uuid("actor_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("idx_ticket_events_ticket_created").on(t.ticketId, t.createdAt)],
);

// Normalized venues prevent spelling mismatches in overlap checks.
export const ormawaVenues = pgTable(
  "ormawa_venues",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    cabinetId: uuid("cabinet_id")
      .notNull()
      .references(() => cabinets.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    building: text("building"),
    capacity: integer("capacity"),
    isActive: boolean("is_active").notNull().default(true),
  },
  (t) => [
    uniqueIndex("ormawa_venues_cabinet_slug_uidx").on(t.cabinetId, t.slug),
  ],
);

export const ormawaEvents = pgTable(
  "ormawa_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    cabinetId: uuid("cabinet_id")
      .notNull()
      .references(() => cabinets.id, { onDelete: "restrict" }),
    venueId: uuid("venue_id").references(() => ormawaVenues.id, {
      onDelete: "set null",
    }),
    organizerName: text("organizer_name").notNull(),
    title: text("title").notNull(),
    eventType: eventTypeEnum("event_type").notNull(),
    startAt: timestamp("start_at", { withTimezone: true }).notNull(),
    endAt: timestamp("end_at", { withTimezone: true }).notNull(),
    venueLabel: text("venue_label"),
    status: eventStatusEnum("status").notNull().default("scheduled"),
    attendanceMeta: jsonb("attendance_meta").$type<AttendanceMeta>().notNull().default(sql`'{}'::jsonb`),
    createdBy: uuid("created_by").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("idx_events_window").on(t.startAt, t.endAt),
    index("idx_events_venue_window").on(t.venueId, t.startAt, t.endAt),
    check("ormawa_events_valid_window_check", sql`${t.endAt} > ${t.startAt}`),
  ],
);

export const eventRsvps = pgTable(
  "event_rsvps",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    eventId: uuid("event_id")
      .notNull()
      .references(() => ormawaEvents.id, { onDelete: "cascade" }),
    ormawaName: text("ormawa_name").notNull(),
    representativeName: text("representative_name").notNull(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    status: rsvpStatusEnum("status").notNull().default("rsvp"),
    checkedInAt: timestamp("checked_in_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("event_rsvps_event_ormawa_uidx").on(t.eventId, t.ormawaName),
  ],
);

export const clinicSubmissions = pgTable(
  "clinic_submissions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    cabinetId: uuid("cabinet_id")
      .notNull()
      .references(() => cabinets.id, { onDelete: "restrict" }),
    eventId: uuid("event_id").references(() => ormawaEvents.id, {
      onDelete: "set null",
    }),
    ormawaName: text("ormawa_name").notNull(),
    documentType: clinicDocumentTypeEnum("document_type").notNull(),
    title: text("title").notNull(),
    documentUrl: text("document_url"),
    checklist: jsonb("checklist").$type<ClinicChecklistItem[]>().notNull().default(sql`'[]'::jsonb`),
    status: clinicStatusEnum("status").notNull().default("submitted"),
    reviewerId: uuid("reviewer_id").references(() => users.id, {
      onDelete: "set null",
    }),
    reviewerNote: text("reviewer_note"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("idx_clinic_cabinet_status").on(t.cabinetId, t.status),
  ],
);

// Aggregate-only bottleneck records; store no personal reporter data.
export const budgetBottlenecks = pgTable(
  "budget_bottlenecks",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    cabinetId: uuid("cabinet_id")
      .notNull()
      .references(() => cabinets.id, { onDelete: "restrict" }),
    ormawaType: text("ormawa_type").notNull(),
    stageStuck: text("stage_stuck").notNull(),
    category: text("category").notNull(),
    daysDelayed: integer("days_delayed").notNull().default(0),
    quarter: integer("quarter").notNull(),
    status: bottleneckStatusEnum("status").notNull().default("open"),
    summaryNote: text("summary_note"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    check("budget_bottlenecks_quarter_check", sql`${t.quarter} BETWEEN 1 AND 4`),
    check("budget_bottlenecks_days_check", sql`${t.daysDelayed} >= 0`),
    index("idx_budget_bottlenecks_cabinet_q").on(t.cabinetId, t.quarter, t.status),
  ],
);

export const policyBriefs = pgTable(
  "policy_briefs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    cabinetId: uuid("cabinet_id")
      .notNull()
      .references(() => cabinets.id, { onDelete: "restrict" }),
    slug: text("slug").notNull(),
    scope: briefScopeEnum("scope").notNull(),
    stage: briefStageEnum("stage").notNull().default("kajian"),
    title: text("title").notNull(),
    summary: text("summary"),
    documentUrl: text("document_url"),
    audienceHeld: boolean("audience_held").notNull().default(false),
    audienceDate: timestamp("audience_date", { withTimezone: true }),
    approvalStatus: approvalStatusEnum("approval_status").notNull().default("pending"),
    approvedBy: uuid("approved_by").references(() => users.id, {
      onDelete: "set null",
    }),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    reviewNote: text("review_note"),
    createdBy: uuid("created_by").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("policy_briefs_cabinet_slug_uidx").on(t.cabinetId, t.slug),
    index("idx_policy_briefs_cabinet_scope_stage").on(t.cabinetId, t.scope, t.stage),
  ],
);

export const satyaReports = pgTable(
  "satya_reports",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    cabinetId: uuid("cabinet_id")
      .notNull()
      .references(() => cabinets.id, { onDelete: "restrict" }),
    quarter: integer("quarter").notNull(),
    title: text("title").notNull(),
    pdfUrl: text("pdf_url").notNull(),
    metricsSnapshot: jsonb("metrics_snapshot").$type<ReportMetricsSnapshot>().notNull(),
    signedByPresmaId: uuid("signed_by_presma_id").references(() => users.id, {
      onDelete: "set null",
    }),
    signedByBendumId: uuid("signed_by_bendum_id").references(() => users.id, {
      onDelete: "set null",
    }),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("satya_reports_cabinet_quarter_uidx").on(t.cabinetId, t.quarter),
    check("satya_reports_quarter_check", sql`${t.quarter} BETWEEN 1 AND 4`),
  ],
);

export const roadmapItems = pgTable(
  "roadmap_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    cabinetId: uuid("cabinet_id")
      .notNull()
      .references(() => cabinets.id, { onDelete: "cascade" }),
    quarter: integer("quarter").notNull(),
    phaseLabel: text("phase_label").notNull(),
    title: text("title").notNull(),
    description: text("description"),
    orgUnitId: uuid("org_unit_id").references(() => orgUnits.id, {
      onDelete: "set null",
    }),
    status: roadmapStatusEnum("status").notNull().default("scheduled"),
    sortOrder: integer("sort_order").notNull().default(0),
    dueDate: timestamp("due_date", { withTimezone: true }),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    check("roadmap_items_quarter_check", sql`${t.quarter} BETWEEN 1 AND 4`),
    index("idx_roadmap_cabinet_quarter").on(t.cabinetId, t.quarter),
  ],
);

export const kpis = pgTable(
  "kpis",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    cabinetId: uuid("cabinet_id")
      .notNull()
      .references(() => cabinets.id, { onDelete: "cascade" }),
    orgUnitId: uuid("org_unit_id").references(() => orgUnits.id, {
      onDelete: "set null",
    }),
    code: text("code").notNull(),
    label: text("label").notNull(),
    targetValue: doublePrecision("target_value").notNull(),
    currentValue: doublePrecision("current_value").notNull().default(0),
    unit: text("unit").notNull(),
    quarter: integer("quarter"),
    sourceModule: text("source_module"),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("kpis_cabinet_code_uidx").on(t.cabinetId, t.code),
    check("kpis_quarter_check", sql`${t.quarter} IS NULL OR (${t.quarter} BETWEEN 1 AND 4)`),
  ],
);

// Append-only by application convention.
export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    cabinetId: uuid("cabinet_id").references(() => cabinets.id, {
      onDelete: "set null",
    }),
    actorId: uuid("actor_id").references(() => users.id, {
      onDelete: "set null",
    }),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: uuid("entity_id"),
    diffJson: jsonb("diff_json").$type<Record<string, unknown>>(),
    ipHash: text("ip_hash"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("idx_audit_logs_entity").on(t.entityType, t.entityId),
    index("idx_audit_logs_cabinet_created").on(t.cabinetId, t.createdAt),
  ],
);
