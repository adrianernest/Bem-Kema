import { and, asc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { advocacyTickets, getDb, ticketEvents } from "@/db";
import { apiError } from "@/lib/api-error";

const TICKET_CODE_PATTERN = /^SK-\d{4}-\d{4}$/;

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ code: string }> },
) {
  const { code } = await context.params;
  const normalized = code.trim().toUpperCase();

  if (!TICKET_CODE_PATTERN.test(normalized)) {
    return apiError(400, "INVALID_TICKET_CODE", "Format kode tiket harus SK-YYYY-XXXX.");
  }

  if (!process.env.DATABASE_URL) {
    return apiError(503, "DATABASE_UNAVAILABLE", "Database belum terhubung.");
  }

  const db = getDb();
  const [ticket] = await db
    .select({
      id: advocacyTickets.id,
      ticketCode: advocacyTickets.ticketCode,
      category: advocacyTickets.category,
      title: advocacyTickets.title,
      status: advocacyTickets.status,
      slaDueAt: advocacyTickets.slaDueAt,
      firstRespAt: advocacyTickets.firstRespAt,
      publicNote: advocacyTickets.publicNote,
      createdAt: advocacyTickets.createdAt,
      updatedAt: advocacyTickets.updatedAt,
    })
    .from(advocacyTickets)
    .where(eq(advocacyTickets.ticketCode, normalized));

  if (!ticket) {
    return apiError(404, "TICKET_NOT_FOUND", `Tiket ${normalized} tidak ditemukan.`);
  }

  const timeline = await db
    .select({
      fromStatus: ticketEvents.fromStatus,
      toStatus: ticketEvents.toStatus,
      note: ticketEvents.note,
      createdAt: ticketEvents.createdAt,
    })
    .from(ticketEvents)
    .where(and(eq(ticketEvents.ticketId, ticket.id), eq(ticketEvents.isPublic, true)))
    .orderBy(asc(ticketEvents.createdAt));

  return NextResponse.json({
    data: {
      ticketCode: ticket.ticketCode,
      category: ticket.category,
      title: ticket.title,
      status: ticket.status,
      slaDueAt: ticket.slaDueAt,
      firstRespAt: ticket.firstRespAt,
      publicNote: ticket.publicNote,
      createdAt: ticket.createdAt,
      updatedAt: ticket.updatedAt,
      timeline,
    },
  });
}
