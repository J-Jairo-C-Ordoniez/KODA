import { type NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/backend/utils/handleApiError";
import { getSessionContext, requireSuperAdmin } from "@/backend/utils/routeGuard";
import planController from "@/backend/crossCutting/plans/controllers/plan.controller";

export async function GET(): Promise<NextResponse> {
  return planController.getPlans();
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const ctx = await getSessionContext();
    const guard = requireSuperAdmin(ctx);
    if (guard) return guard;

    const data = await req.json();
    return planController.createPlan(data);
  } catch (error) {
    return handleApiError(error);
  }
}
