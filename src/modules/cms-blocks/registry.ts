import { z } from "zod";

const safeHrefSchema = z
  .string()
  .min(1)
  .refine(
    (val) =>
      val.startsWith("/") ||
      val.startsWith("#") ||
      val.startsWith("https://") ||
      val.startsWith("http://"),
    { error: "Tautan harus berupa path relatif (/ atau #) atau URL http(s)." },
  );

const ctaSchema = z.object({
  label: z.string().min(1, { error: "Label tombol wajib diisi." }),
  href: safeHrefSchema,
});

const baseBlockMeta = {
  id: z.string().min(1, { error: "ID blok wajib diisi." }),
  version: z.number().int().positive().default(1),
};

export const heroBlockSchema = z.object({
  ...baseBlockMeta,
  type: z.literal("Hero"),
  data: z.object({
    eyebrow: z.string().optional(),
    title: z.string().min(1, { error: "Judul hero wajib diisi." }),
    subtitle: z.string().optional(),
    primaryCta: ctaSchema.optional(),
    secondaryCta: ctaSchema.optional(),
  }),
});

export const philosophyGridBlockSchema = z.object({
  ...baseBlockMeta,
  type: z.literal("PhilosophyGrid"),
  data: z.object({
    heading: z.string().min(1),
    columns: z.union([z.literal(2), z.literal(3), z.literal(4)]).default(2),
    items: z
      .array(
        z.object({
          title: z.string().min(1),
          description: z.string().min(1),
          tag: z.string().optional(),
        }),
      )
      .min(1),
  }),
});

export const orgTreeBlockSchema = z.object({
  ...baseBlockMeta,
  type: z.literal("OrgTree"),
  data: z.object({
    heading: z.string().default("Struktur Organisasi"),
    rootUnitSlug: z.string().optional(),
    maxTier: z.number().int().min(1).max(6).default(4),
  }),
});

export const richTextBlockSchema = z.object({
  ...baseBlockMeta,
  type: z.literal("RichText"),
  data: z.object({
    heading: z.string().optional(),
    paragraphs: z.array(z.string().min(1)).min(1),
  }),
});

export const dataMetricBlockSchema = z.object({
  ...baseBlockMeta,
  type: z.literal("DataMetric"),
  data: z.object({
    heading: z.string().optional(),
    items: z
      .array(
        z.object({
          label: z.string().min(1),
          value: z.string().min(1),
          note: z.string().optional(),
        }),
      )
      .min(1),
  }),
});

export const timelineBlockSchema = z.object({
  ...baseBlockMeta,
  type: z.literal("Timeline"),
  data: z.object({
    heading: z.string().min(1),
    items: z
      .array(
        z.object({
          label: z.string().min(1),
          title: z.string().min(1),
          description: z.string().optional(),
          status: z.enum(["scheduled", "in_progress", "completed"]).default("scheduled"),
        }),
      )
      .min(1),
  }),
});

export const accordionBlockSchema = z.object({
  ...baseBlockMeta,
  type: z.literal("Accordion"),
  data: z.object({
    heading: z.string().min(1),
    items: z
      .array(
        z.object({
          question: z.string().min(1),
          answer: z.string().min(1),
        }),
      )
      .min(1),
  }),
});

export const documentViewerBlockSchema = z.object({
  ...baseBlockMeta,
  type: z.literal("DocumentViewer"),
  data: z.object({
    heading: z.string().min(1),
    documentTitle: z.string().min(1),
    documentUrl: safeHrefSchema,
    summary: z.string().optional(),
  }),
});

export const actionTrackerBlockSchema = z.object({
  ...baseBlockMeta,
  type: z.literal("ActionTracker"),
  data: z.object({
    heading: z.string().min(1),
    items: z
      .array(
        z.object({
          title: z.string().min(1),
          status: z.string().min(1),
          description: z.string().min(1),
          href: safeHrefSchema.optional(),
        }),
      )
      .min(1),
  }),
});

export const formEmbedBlockSchema = z.object({
  ...baseBlockMeta,
  type: z.literal("FormEmbed"),
  data: z.object({
    heading: z.string().min(1),
    description: z.string().optional(),
    formKey: z.enum(["satya_kawal", "prakarsa_temu_rsvp", "clinic_submission", "custom"]),
    targetHref: safeHrefSchema.optional(),
  }),
});

export const galleryBlockSchema = z.object({
  ...baseBlockMeta,
  type: z.literal("Gallery"),
  data: z.object({
    heading: z.string().min(1),
    items: z
      .array(
        z.object({
          imageUrl: safeHrefSchema,
          alt: z.string().min(1, { error: "Alt text wajib diisi untuk aksesibilitas." }),
          caption: z.string().optional(),
        }),
      )
      .min(1),
  }),
});

export const BLOCK_REGISTRY = {
  Hero: heroBlockSchema,
  PhilosophyGrid: philosophyGridBlockSchema,
  OrgTree: orgTreeBlockSchema,
  RichText: richTextBlockSchema,
  DataMetric: dataMetricBlockSchema,
  Timeline: timelineBlockSchema,
  Accordion: accordionBlockSchema,
  DocumentViewer: documentViewerBlockSchema,
  ActionTracker: actionTrackerBlockSchema,
  FormEmbed: formEmbedBlockSchema,
  Gallery: galleryBlockSchema,
} as const;

export type BlockType = keyof typeof BLOCK_REGISTRY;

export const cmsBlockSchema = z.discriminatedUnion("type", [
  heroBlockSchema,
  philosophyGridBlockSchema,
  orgTreeBlockSchema,
  richTextBlockSchema,
  dataMetricBlockSchema,
  timelineBlockSchema,
  accordionBlockSchema,
  documentViewerBlockSchema,
  actionTrackerBlockSchema,
  formEmbedBlockSchema,
  galleryBlockSchema,
]);

export type CmsBlock = z.infer<typeof cmsBlockSchema>;

export const cmsBlocksArraySchema = z.array(cmsBlockSchema);

export interface BlockValidationReport {
  validBlocks: CmsBlock[];
  errors: { index: number; id?: string; type?: string; issues: string[] }[];
}

/**
 * Validates raw JSONB blocks without crashing the whole page when one block is malformed.
 */
export function validateBlocksSafely(rawBlocks: unknown[]): BlockValidationReport {
  const validBlocks: CmsBlock[] = [];
  const errors: BlockValidationReport["errors"] = [];

  rawBlocks.forEach((raw, index) => {
    const parsed = cmsBlockSchema.safeParse(raw);
    if (parsed.success) {
      validBlocks.push(parsed.data);
      return;
    }

    const candidate =
      raw && typeof raw === "object" ? (raw as Record<string, unknown>) : undefined;
    errors.push({
      index,
      id: typeof candidate?.id === "string" ? candidate.id : undefined,
      type: typeof candidate?.type === "string" ? candidate.type : undefined,
      issues: parsed.error.issues.map((i) => `${i.path.join(".") || "root"}: ${i.message}`),
    });
  });

  return { validBlocks, errors };
}

export function getRegisteredBlockTypes(): BlockType[] {
  return Object.keys(BLOCK_REGISTRY) as BlockType[];
}
