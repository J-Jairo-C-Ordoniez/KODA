import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { authSecret } from "@/lib/authSecret";
import { getDashboardHomeByRole, isValidDashboardRole } from "@/lib/dashboardRoutes";

const TENANT_API_REGEX = /^\/api\/([^/]+)\/(sales|customers|employees|settings|catalog|variants|summary|profile|subscription)/;
const ADMIN_API_REGEX = /^\/api\/(tenants|subscriptions|plans)(\/|$)/;

function applySecurityHeaders(res: NextResponse): NextResponse {
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("X-XSS-Protection", "0");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
  res.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  res.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  res.headers.set("Cross-Origin-Resource-Policy", "same-origin");
  return res;
}

function unauthorized(message = "No autorizado"): NextResponse {
  const res = NextResponse.json(
    { success: false, error: message, code: "UNAUTHORIZED" },
    { status: 401 }
  );
  return applySecurityHeaders(res);
}

function forbidden(message = "Acceso denegado"): NextResponse {
  const res = NextResponse.json(
    { success: false, error: message, code: "FORBIDDEN" },
    { status: 403 }
  );
  return applySecurityHeaders(res);
}

function createSanitizedRequestHeaders(
  req: NextRequest,
  context?: { tenantId?: string; userId?: string; role?: string }
): Headers {
  const requestHeaders = new Headers(req.headers);
  requestHeaders.delete("x-tenant-id");
  requestHeaders.delete("x-user-id");
  requestHeaders.delete("x-user-role");

  if (context) {
    if (context.tenantId !== undefined) {
      requestHeaders.set("x-tenant-id", context.tenantId);
    }
    if (context.userId !== undefined) {
      requestHeaders.set("x-user-id", context.userId);
    }
    if (context.role !== undefined) {
      requestHeaders.set("x-user-role", context.role);
    }
  }

  return requestHeaders;
}

function clearNextAuthSessionCookies(req: NextRequest, res: NextResponse): NextResponse {
  const cookiesToClear = new Set([
    "next-auth.session-token",
    "__Secure-next-auth.session-token",
  ]);

  for (const cookie of req.cookies.getAll()) {
    if (
      cookie.name.startsWith("next-auth.session-token") ||
      cookie.name.startsWith("__Secure-next-auth.session-token")
    ) {
      cookiesToClear.add(cookie.name);
    }
  }

  for (const name of cookiesToClear) {
    res.cookies.set(name, "", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: name.startsWith("__Secure-"),
      maxAge: 0,
      expires: new Date(0),
    });
  }

  return res;
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname === "/") {
    const token = await getToken({ req, secret: authSecret });
    const hasInvalidSession =
      Boolean(token) &&
      (Boolean(token?.revoked) ||
        !token?.id ||
        !isValidDashboardRole(token?.role as string | undefined));

    const requestHeaders = createSanitizedRequestHeaders(req);
    const res = NextResponse.next({
      request: { headers: requestHeaders },
    });

    if (hasInvalidSession) {
      clearNextAuthSessionCookies(req, res);
      res.headers.set("Cache-Control", "no-store");
    }

    return applySecurityHeaders(res);
  }

  const tenantMatch = TENANT_API_REGEX.exec(pathname);
  if (tenantMatch) {
    const token = await getToken({ req, secret: authSecret });
    if (token?.suspended) {
      const res = NextResponse.json(
        {
          success: false,
          error:
            "Tu tienda se encuentra suspendida temporalmente. Comunícate con soporte para reactivar el acceso.",
          code: "TENANT_SUSPENDED",
        },
        { status: 403 }
      );
      return applySecurityHeaders(res);
    }
    if (!token || token.revoked || !token.id) return unauthorized();

    const tenantIdFromPath = tenantMatch[1];
    const tokenTenantId = (token.tenantId as string) ?? "";
    const tokenRole = (token.role as string) ?? "";

    if (tokenRole !== "superAdmin" && (!tokenTenantId || tokenTenantId !== tenantIdFromPath)) {
      return forbidden("Acceso denegado a este comercio");
    }

    const requestHeaders = createSanitizedRequestHeaders(req, {
      tenantId: tokenTenantId,
      userId: (token.sub as string) ?? "",
      role: tokenRole,
    });

    const res = NextResponse.next({
      request: { headers: requestHeaders },
    });
    res.headers.set("Cache-Control", "no-store");
    return applySecurityHeaders(res);
  }

  if (ADMIN_API_REGEX.test(pathname) && req.method !== "GET") {
    const token = await getToken({ req, secret: authSecret });
    if (!token || token.revoked || !token.id) return unauthorized();
    if (token.role !== "superAdmin") return forbidden();

    const requestHeaders = createSanitizedRequestHeaders(req, {
      userId: (token.sub as string) ?? "",
      role: (token.role as string) ?? "",
    });

    const res = NextResponse.next({
      request: { headers: requestHeaders },
    });
    res.headers.set("Cache-Control", "no-store");
    return applySecurityHeaders(res);
  }

  if (pathname.startsWith("/dashboard")) {
    const token = await getToken({ req, secret: authSecret });
    if (!token) {
      const loginUrl = new URL("/auth/login", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return applySecurityHeaders(NextResponse.redirect(loginUrl));
    }

    if (token.suspended) {
      return applySecurityHeaders(NextResponse.redirect(new URL("/suspended", req.url)));
    }

    const role = token.role as string | undefined;

    if (token.revoked || !token.id || !isValidDashboardRole(role)) {
      const homeRedirect = NextResponse.redirect(new URL("/", req.url));
      clearNextAuthSessionCookies(req, homeRedirect);
      homeRedirect.headers.set("Cache-Control", "no-store");
      return applySecurityHeaders(homeRedirect);
    }

    const roleHome = getDashboardHomeByRole(role);

    if (pathname === "/dashboard") {
      return applySecurityHeaders(NextResponse.redirect(new URL(roleHome, req.url)));
    }

    if (pathname.startsWith("/dashboard/admin") && role !== "superAdmin") {
      return applySecurityHeaders(NextResponse.redirect(new URL(roleHome, req.url)));
    }

    if (pathname.startsWith("/dashboard/business") && role !== "admin") {
      return applySecurityHeaders(NextResponse.redirect(new URL(roleHome, req.url)));
    }

    if (pathname.startsWith("/dashboard/employee") && role !== "employee") {
      return applySecurityHeaders(NextResponse.redirect(new URL(roleHome, req.url)));
    }
  }

  const requestHeaders = createSanitizedRequestHeaders(req);
  const res = NextResponse.next({
    request: { headers: requestHeaders },
  });
  return applySecurityHeaders(res);
}

export const config = {
  matcher: [
    "/",
    "/dashboard/:path*",
    "/api/:tenantId/sales/:path*",
    "/api/:tenantId/customers/:path*",
    "/api/:tenantId/employees/:path*",
    "/api/:tenantId/settings/:path*",
    "/api/:tenantId/catalog/:path*",
    "/api/:tenantId/variants/:path*",
    "/api/:tenantId/summary/:path*",
    "/api/:tenantId/profile/:path*",
    "/api/:tenantId/subscription/:path*",
    "/api/store/:path*",
    "/api/tenants/:path*",
    "/api/subscriptions/:path*",
    "/api/plans/:path*",
  ],
};
