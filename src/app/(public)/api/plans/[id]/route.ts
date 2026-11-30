import { type NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/backend/utils/handleApiError";
import { getSessionContext, requireSuperAdmin } from "@/backend/utils/routeGuard";
import planController from "@/backend/crossCutting/plans/controllers/plan.controller";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  const { id } = await params;
  return planController.getPlan(id);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const ctx = await getSessionContext();
    const guard = requireSuperAdmin(ctx);
    if (guard) return guard;

    const { id } = await params;
    const data = await req.json();
    return planController.updatePlan(id, data);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  const ctx = await getSessionContext();
  const guard = requireSuperAdmin(ctx);
  if (guard) return guard;

  const { id } = await params;
  return planController.deletePlan(id);
}
