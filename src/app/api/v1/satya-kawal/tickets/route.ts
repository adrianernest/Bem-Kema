import { NextRequest, NextResponse } from "next/server";
import { apiError, zodApiError } from "@/lib/api-error";
import { encryptReporterContact, hashIpForAudit } from "@/lib/crypto";
import { advocacyTickets, auditLogs, getDb, ticketEvents } from "@/db";
import { getActiveCabinet, isModuleEnabled } from "@/modules/cabinet/queries";
import {
  computeSlaDueAt,
  createTicketSchema,
  generateTicketCode,
  isPpksReferralCategory,
} from "@/modules/satya-kawal/sla";

export async function POST(request: NextRequest) {
  const cabinet = await getActiveCabinet();
  if (!isModuleEnabled(cabinet, "satya_kawal")) {
    return apiError(403, "MODULE_DISABLED", "Modul Satya Kawal sedang tidak aktif.");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "INVALID_JSON", "Body request harus berupa JSON yang valid.");
  }

  const parsed = createTicketSchema.safeParse(body);
  if (!parsed.success) {
    return zodApiError(parsed.error);
  }

  // Enforce Satgas PPKS safety rule: do not store severe violence chronologies in open ticketing DB.
  if (isPpksReferralCategory(parsed.data.category)) {
    return NextResponse.json(
      {
        error: {
          code: "PPKS_REFERRAL_REQUIRED",
          message:
            "Demi keamanan pelapor, laporan terkait Satgas PPKS tidak disimpan di formulir tiket umum. Silakan gunakan jalur rujukan resmi terenkripsi.",
          details: [
            {
              referralUrl: process.env.NEXT_PUBLIC_SATGAS_PPKS_URL ?? null,
              hotlineConfigured: Boolean(process.env.NEXT_PUBLIC_SATGAS_PPKS_HOTLINE),
            },
          ],
        },
      },
      { status: 422 },
    );
  }

  if (!process.env.DATABASE_URL || cabinet.source === "fallback") {
    return apiError(
      503,
      "DATABASE_UNAVAILABLE",
      "Database belum terhubung. Atur DATABASE_URL terlebih dahulu.",
    );
  }

  let reporterEnc: string | null = null;
  let encKeyVersion: string | null = null;
  if (!parsed.data.isAnonymous && parsed.data.reporterContact) {
    try {
      const encrypted = encryptReporterContact(parsed.data.reporterContact);
      reporterEnc = encrypted.envelope;
      encKeyVersion = encrypted.keyVersion;
    } catch {
      return apiError(
        503,
        "ENCRYPTION_UNAVAILABLE",
        "Kunci enkripsi pelapor belum dikonfigurasi pada server.",
      );
    }
  }

  const now = new Date();
  const slaDueAt = computeSlaDueAt(now);
  const ticketCode = generateTicketCode(cabinet.periodYear);
  const forwardedIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  const db = getDb();
  const [created] = await db.transaction(async (tx) => {
    const inserted = await tx
      .insert(advocacyTickets)
      .values({
        cabinetId: cabinet.id,
        ticketCode,
        category: parsed.data.category,
        title: parsed.data.title,
        description: parsed.data.description,
        isAnonymous: parsed.data.isAnonymous,
        reporterEnc,
        encKeyVersion,
        status: "received",
        slaDueAt,
        publicNote: "Aduan telah diterima sistem Satya Kawal dan menunggu verifikasi awal.",
      })
      .returning({
        id: advocacyTickets.id,
        ticketCode: advocacyTickets.ticketCode,
        status: advocacyTickets.status,
        slaDueAt: advocacyTickets.slaDueAt,
      });

    const row = inserted[0];
    if (!row) return inserted;

    await tx.insert(ticketEvents).values({
      ticketId: row.id,
      fromStatus: null,
      toStatus: "received",
      note: "Tiket dibuat dan masuk antrean verifikasi Adkastrat.",
      isPublic: true,
    });

    await tx.insert(auditLogs).values({
      cabinetId: cabinet.id,
      action: "ticket.created",
      entityType: "advocacy_tickets",
      entityId: row.id,
      diffJson: { category: parsed.data.category, isAnonymous: parsed.data.isAnonymous },
      ipHash: hashIpForAudit(forwardedIp),
    });

    return inserted;
  });

  return NextResponse.json(
    {
      data: {
        ticketCode: created?.ticketCode,
        status: created?.status,
        slaDueAt: created?.slaDueAt,
      },
    },
    { status: 201 },
  );
}
