import { NextRequest, NextResponse } from "next/server";
import { getActiveCabinet, getOrgTreeForCabinet } from "@/modules/cabinet/queries";
import { findUnitBySlug, type OrgUnitNode } from "@/modules/org-structure/tree";

function filterTreeByType(nodes: OrgUnitNode[], unitType: string): OrgUnitNode[] {
  const matched: OrgUnitNode[] = [];
  for (const node of nodes) {
    if (node.unitType === unitType) {
      matched.push(node);
    } else if (node.children.length > 0) {
      matched.push(...filterTreeByType(node.children, unitType));
    }
  }
  return matched;
}

export async function GET(request: NextRequest) {
  const requestedCabinetId = request.nextUrl.searchParams.get("cabinetId");
  const typeFilter = request.nextUrl.searchParams.get("type");
  const slugFilter = request.nextUrl.searchParams.get("slug");

  const cabinet = await getActiveCabinet();
  const targetCabinetId = requestedCabinetId ?? cabinet.id;
  const { tree, source } = await getOrgTreeForCabinet(targetCabinetId);

  if (slugFilter) {
    const unit = findUnitBySlug(tree, slugFilter);
    return NextResponse.json({ data: unit, meta: { cabinetId: targetCabinetId, source } });
  }

  const data = typeFilter ? filterTreeByType(tree, typeFilter) : tree;
  return NextResponse.json({
    data,
    meta: { cabinetId: targetCabinetId, source },
  });
}
