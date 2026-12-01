import { type NextRequest, NextResponse } from 'next/server';
import policyController from '@/backend/crossCutting/policies/controllers/policy.controller';
import { handleApiError } from '@/backend/utils/handleApiError';

// ─── GET /api/legal/[key] — Public: retrieve whitelisted legal policy ─────────
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ key: string }> }
): Promise<NextResponse> {
  try {
    const { key } = await params;
    return await policyController.getPublicPolicy(key);
  } catch (error) {
    return handleApiError(error);
  }
}
