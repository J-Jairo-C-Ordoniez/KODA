import { NextRequest, NextResponse } from "next/server";
import authController from "@/backend/crossCutting/auth/controllers/auth.controller";
import { apiResponse } from "@/backend/utils/apiResponse";

// ─── POST /api/auth/forgotPassword/reset — Public: reset password ─────────────
export async function POST(req: NextRequest): Promise<NextResponse> {
  let data: unknown;
  try {
    data = await req.json();
  } catch {
    return apiResponse.error("Cuerpo de la solicitud inválido.", 400, {
      code: "INVALID_JSON",
    });
  }

  return authController.resetPassword(data);
}
