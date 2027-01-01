import { NextResponse } from "next/server";
import type { ZodError } from "zod";

export interface ApiErrorPayload {
  error: {
    code: string;
    message: string;
    details?: unknown[];
  };
}

export function apiError(
  status: number,
  code: string,
  message: string,
  details?: unknown[],
) {
  const body: ApiErrorPayload = {
    error: details && details.length > 0 ? { code, message, details } : { code, message },
  };
  return NextResponse.json(body, { status });
}

export function zodApiError(err: ZodError, message = "Validasi input gagal.") {
  const details = err.issues.map((issue) => ({
    path: issue.path.join("."),
    code: issue.code,
    message: issue.message,
  }));
  return apiError(400, "VALIDATION_ERROR", message, details);
}
