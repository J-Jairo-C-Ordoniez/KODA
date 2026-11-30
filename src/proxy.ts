import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

const TENANT_API_REGEX = /^\/api\/([^/]+)\/(sales|customers|employees|settings|catalog|variants)/;
const DASHBOARD_API_REGEX = /^\/api\/dashboard/;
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

function getDashboardHomeByRole(role: string | undefined): string {
  switch (role) {
    case "superAdmin":
      return "/dashboard/admin/metrics";
    case "admin":
      return "/dashboard/business";
    case "employee":
      return "/dashboard/employee/sales";
    default:
      return "/";
  }
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const tenantMatch = TENANT_API_REGEX.exec(pathname);
  if (tenantMatch) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) return unauthorized();

    const tenantIdFromPath = tenantMatch[1];
    const tokenTenantId = (token.tenantId as string) ?? "";
    const tokenRole = (token.role as string) ?? "";

    if (tokenRole !== "superAdmin" && (!tokenTenantId || tokenTenantId !== tenantIdFromPath)) {
      return forbidden("Acceso denegado a este comercio");
    }

    const res = NextResponse.next();
    res.headers.set("x-tenant-id", tokenTenantId);
    res.headers.set("x-user-id", (token.sub as string) ?? "");
    res.headers.set("x-user-role", tokenRole);
    res.headers.set("Cache-Control", "no-store");
    return applySecurityHeaders(res);
  }

  if (DASHBOARD_API_REGEX.test(pathname)) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) return unauthorized();

    const res = NextResponse.next();
    res.headers.set("x-user-id", (token.sub as string) ?? "");
    res.headers.set("x-user-role", (token.role as string) ?? "");
    res.headers.set("x-tenant-id", (token.tenantId as string) ?? "");
    res.headers.set("Cache-Control", "no-store");
    return applySecurityHeaders(res);
  }

  if (ADMIN_API_REGEX.test(pathname) && req.method !== "GET") {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) return unauthorized();
    if (token.role !== "superAdmin") return forbidden();

    const res = NextResponse.next();
    res.headers.set("x-user-id", (token.sub as string) ?? "");
    res.headers.set("x-user-role", (token.role as string) ?? "");
    res.headers.set("Cache-Control", "no-store");
    return applySecurityHeaders(res);
  }

  if (pathname.startsWith("/dashboard")) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      const loginUrl = new URL("/auth/login", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const role = token.role as string | undefined;
    const roleHome = getDashboardHomeByRole(role);

    if (pathname === "/dashboard") {
      return NextResponse.redirect(new URL(roleHome, req.url));
    }

    if (pathname.startsWith("/dashboard/admin") && role !== "superAdmin") {
      return NextResponse.redirect(new URL(roleHome, req.url));
    }

    if (pathname.startsWith("/dashboard/business") && role !== "admin") {
      return NextResponse.redirect(new URL(roleHome, req.url));
    }

    if (pathname.startsWith("/dashboard/employee") && role !== "employee") {
      return NextResponse.redirect(new URL(roleHome, req.url));
    }
  }

  const res = NextResponse.next();
  return applySecurityHeaders(res);
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/api/:tenantId/sales/:path*",
    "/api/:tenantId/customers/:path*",
    "/api/:tenantId/employees/:path*",
    "/api/:tenantId/settings/:path*",
    "/api/:tenantId/catalog/:path*",
    "/api/:tenantId/variants/:path*",
    "/api/dashboard/:path*",
    "/api/tenants/:path*",
    "/api/subscriptions/:path*",
    "/api/plans/:path*",
  ],
};
