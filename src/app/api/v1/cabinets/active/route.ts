import { NextRequest, NextResponse } from "next/server";
import { apiError } from "@/lib/api-error";
import { getActiveCabinet } from "@/modules/cabinet/queries";

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("slug") ?? undefined;
  const cabinet = await getActiveCabinet(slug);

  if (slug && cabinet.source === "database" && cabinet.slug !== slug) {
    return apiError(404, "CABINET_NOT_FOUND", `Kabinet dengan slug "${slug}" tidak ditemukan.`);
  }

  return NextResponse.json({
    data: {
      id: cabinet.id,
      slug: cabinet.slug,
      name: cabinet.name,
      tagline: cabinet.tagline,
      periodYear: cabinet.periodYear,
      themeTokens: cabinet.themeTokens,
      enabledModules: cabinet.enabledModules,
      source: cabinet.source,
    },
  });
}
