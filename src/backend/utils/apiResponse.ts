import { NextResponse } from "next/server";

import { ErrorCode } from "@/backend/utils/appError";
import { secureHeaders } from "@/backend/utils/routeGuard";

export interface ApiErrorOptions {
  code?: ErrorCode;
  details?: Record<string, string[]>;
  requestId?: string;
}

export const apiResponse = {
  success: <T>(data: T, status = 200): NextResponse => {
    return secureHeaders(NextResponse.json({ success: true, data }, { status }));
  },
  error: (message: string, status = 400, options?: ApiErrorOptions): NextResponse => {
    const payload: {
      success: false;
      error: string;
      code?: ErrorCode;
      details?: Record<string, string[]>;
      requestId?: string;
    } = {
      success: false,
      error: message,
    };

    if (options?.code) payload.code = options.code;
    if (options?.details) payload.details = options.details;
    if (options?.requestId) payload.requestId = options.requestId;

    return secureHeaders(NextResponse.json(payload, { status }));
  },
};
