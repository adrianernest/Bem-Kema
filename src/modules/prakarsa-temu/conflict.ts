import { z } from "zod";

export const PRAKARSA_ATTENDANCE_TARGET_PCT = 85;

export const createOrmawaEventSchema = z
  .object({
    organizerName: z.string().min(2).max(120),
    title: z.string().min(3).max(160),
    eventType: z.enum(["prakarsa_temu", "proker_ormawa", "klinik_lpj"]),
    startAt: z.iso.datetime({ error: "Format waktu mulai harus ISO 8601." }),
    endAt: z.iso.datetime({ error: "Format waktu selesai harus ISO 8601." }),
    venueId: z.uuid().optional(),
    venueLabel: z.string().max(120).optional(),
  })
  .superRefine((data, ctx) => {
    if (new Date(data.endAt).getTime() <= new Date(data.startAt).getTime()) {
      ctx.addIssue({
        code: "custom",
        path: ["endAt"],
        message: "Waktu selesai harus lebih besar dari waktu mulai.",
      });
    }
  });

export interface TimeWindow {
  id: string;
  title: string;
  venueId: string | null;
  startAt: Date;
  endAt: Date;
  status: string;
}

export function eventsOverlap(
  a: Pick<TimeWindow, "startAt" | "endAt">,
  b: Pick<TimeWindow, "startAt" | "endAt">,
): boolean {
  return a.startAt.getTime() < b.endAt.getTime() && b.startAt.getTime() < a.endAt.getTime();
}

export function findVenueConflicts(
  candidate: Pick<TimeWindow, "venueId" | "startAt" | "endAt">,
  existing: TimeWindow[],
): TimeWindow[] {
  if (!candidate.venueId) return [];
  return existing.filter(
    (evt) =>
      evt.status !== "cancelled" &&
      evt.venueId === candidate.venueId &&
      eventsOverlap(candidate, evt),
  );
}

export function computeAttendancePct(totalInvited: number, totalAttended: number): number {
  if (totalInvited <= 0) return 0;
  return Math.round((totalAttended / totalInvited) * 1000) / 10;
}
