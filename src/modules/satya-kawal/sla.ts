import { randomInt } from "node:crypto";
import { z } from "zod";

export const SLA_HOURS = 72; // 3x24 jam

export const TICKET_CATEGORIES = [
  "fasilitas_lahan_baru",
  "telkom_medika",
  "akademik_ta_tak",
  "birokrasi_ormawa",
  "rujukan_satgas_ppks",
  "lainnya",
] as const;

export type TicketCategory = (typeof TICKET_CATEGORIES)[number];

export const TICKET_CATEGORY_LABELS: Record<TicketCategory, string> = {
  fasilitas_lahan_baru: "Fasilitas & Lahan Baru",
  telkom_medika: "Layanan Telkom Medika",
  akademik_ta_tak: "Sistem Akademik / TA / TAK",
  birokrasi_ormawa: "Birokrasi & Pendanaan Ormawa",
  rujukan_satgas_ppks: "Rujukan Ruang Aman / Satgas PPKS",
  lainnya: "Lainnya",
};

export const TICKET_STATUS_LABELS = {
  received: "Diterima",
  field_verification: "Verifikasi Lapangan",
  study_escalation: "Kajian / Eskalasi",
  rectorate_audience: "Audiensi Rektorat",
  resolved: "Selesai / Tindak Lanjut",
} as const;

export type TicketStatus = keyof typeof TICKET_STATUS_LABELS;

export const ALLOWED_TICKET_TRANSITIONS: Record<TicketStatus, readonly TicketStatus[]> = {
  received: ["field_verification", "study_escalation", "resolved"],
  field_verification: ["study_escalation", "rectorate_audience", "resolved"],
  study_escalation: ["rectorate_audience", "resolved"],
  rectorate_audience: ["resolved"],
  resolved: [],
};

export const createTicketSchema = z
  .object({
    category: z.enum(TICKET_CATEGORIES, { error: "Kategori aduan tidak valid." }),
    title: z.string().min(5, { error: "Judul minimal 5 karakter." }).max(140),
    description: z.string().min(15, { error: "Deskripsi minimal 15 karakter." }).max(4000),
    isAnonymous: z.boolean().default(true),
    reporterContact: z.string().max(200).optional(),
    turnstileToken: z.string().min(1, { error: "Verifikasi anti-spam wajib diselesaikan." }).optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.isAnonymous && (!data.reporterContact || data.reporterContact.trim().length < 5)) {
      ctx.addIssue({
        code: "custom",
        path: ["reporterContact"],
        message: "Kontak pelapor wajib diisi untuk aduan non-anonim.",
      });
    }
  });

export const updateTicketSchema = z.object({
  status: z.enum([
    "received",
    "field_verification",
    "study_escalation",
    "rectorate_audience",
    "resolved",
  ]),
  publicNote: z.string().min(3).max(1000).optional(),
  internalNote: z.string().max(2000).optional(),
  expectedVersion: z.number().int().positive(),
});

export function computeSlaDueAt(createdAt: Date): Date {
  return new Date(createdAt.getTime() + SLA_HOURS * 60 * 60 * 1000);
}

export function isTicketSlaBreached(slaDueAt: Date, firstRespAt: Date | null, now = new Date()): boolean {
  const compare = firstRespAt ?? now;
  return compare.getTime() > slaDueAt.getTime();
}

export function canTransitionTicket(from: TicketStatus, to: TicketStatus): boolean {
  if (from === to) return true;
  return ALLOWED_TICKET_TRANSITIONS[from].includes(to);
}

export function generateTicketCode(periodYear: number): string {
  const suffix = randomInt(1000, 9999);
  return `SK-${periodYear}-${suffix}`;
}

export function isPpksReferralCategory(category: TicketCategory): boolean {
  return category === "rujukan_satgas_ppks";
}
