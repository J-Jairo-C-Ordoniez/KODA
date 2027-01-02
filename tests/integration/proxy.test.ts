import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const getTokenMock = vi.fn();

vi.mock("next-auth/jwt", () => ({
  getToken: (...args: unknown[]) => getTokenMock(...args),
}));

const { proxy } = await import("@/proxy");

function getSetCookieHeaders(res: Response): string[] {
  if (typeof res.headers.getSetCookie === "function") {
    return res.headers.getSetCookie();
  }
  const single = res.headers.get("set-cookie");
  return single ? [single] : [];
}

function expectSecurityHeaders(res: Response) {
  expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");
  expect(res.headers.get("X-Frame-Options")).toBe("DENY");
  expect(res.headers.get("X-XSS-Protection")).toBe("0");
  expect(res.headers.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
  expect(res.headers.get("Cross-Origin-Opener-Policy")).toBe("same-origin");
  expect(res.headers.get("Cross-Origin-Resource-Policy")).toBe("same-origin");
}

function expectCookieCleared(setCookies: string[], name: string, expectSecure: boolean) {
  const match = setCookies.find((header) => header.startsWith(`${name}=`));
  expect(match, `Se esperaba Set-Cookie para limpiar ${name}`).toBeDefined();
  expect(match).toContain(`${name}=;`);
  expect(match).toContain("Path=/");
  expect(match).toContain("Max-Age=0");
  expect(match).toContain("HttpOnly");
  expect(match).toMatch(/SameSite=lax/i);
  expect(match).toContain("Expires=Thu, 01 Jan 1970 00:00:00 GMT");
  if (expectSecure) {
    expect(match).toMatch(/;\s*Secure\b/i);
  } else {
    expect(match).not.toMatch(/;\s*Secure\b/i);
  }
}

describe("Integración — proxy()", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("permite acceso a / sin token con headers de seguridad y sin borrar cookies", async () => {
    getTokenMock.mockResolvedValueOnce(null);
    const req = new NextRequest("http://localhost:3000/");

    const res = await proxy(req);

    expect(res.status).toBe(200);
    expect(res.headers.get("location")).toBeNull();
    expect(res.headers.get("Cache-Control")).toBeNull();
    expect(getSetCookieHeaders(res)).toHaveLength(0);
    expectSecurityHeaders(res);
  });

  it.each([
    ["token revocado", { id: "u1", role: "admin", revoked: true }],
    ["token sin id", { id: "", role: "admin", revoked: false }],
    ["token con rol desconocido", { id: "u1", role: "owner", revoked: false }],
    ["token con rol vacío", { id: "u1", role: "", revoked: false }],
  ])(
    "en / con %s no redirige (sin bucle), aplica no-store y limpia cookies seguras, no seguras y chunked",
    async (_label, token) => {
      getTokenMock.mockResolvedValueOnce(token);
      const req = new NextRequest("http://localhost:3000/", {
        headers: {
          cookie:
            "next-auth.session-token=abc; next-auth.session-token.0=c0; __Secure-next-auth.session-token.0=sc0; other=keep",
        },
      });

      const res = await proxy(req);
      const setCookies = getSetCookieHeaders(res);

      expect(res.status).toBe(200);
      expect(res.headers.get("location")).toBeNull();
      expect(res.headers.get("Cache-Control")).toBe("no-store");
      expectSecurityHeaders(res);

      expectCookieCleared(setCookies, "next-auth.session-token", false);
      expectCookieCleared(setCookies, "__Secure-next-auth.session-token", true);
      expectCookieCleared(setCookies, "next-auth.session-token.0", false);
      expectCookieCleared(setCookies, "__Secure-next-auth.session-token.0", true);
      expect(setCookies.some((c) => c.startsWith("other="))).toBe(false);
    },
  );

  it("redirige /dashboard/business sin token a /auth/login con callbackUrl", async () => {
    getTokenMock.mockResolvedValueOnce(null);
    const req = new NextRequest("http://localhost:3000/dashboard/business");

    const res = await proxy(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "http://localhost:3000/auth/login?callbackUrl=%2Fdashboard%2Fbusiness",
    );
    expect(getSetCookieHeaders(res)).toHaveLength(0);
    expectSecurityHeaders(res);
  });

  it("redirige /dashboard/business con token suspendido a /suspended sin limpiar cookies", async () => {
    getTokenMock.mockResolvedValueOnce({
      id: "u1",
      role: "admin",
      suspended: true,
      revoked: true,
    });
    const req = new NextRequest("http://localhost:3000/dashboard/business");

    const res = await proxy(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost:3000/suspended");
    expect(getSetCookieHeaders(res)).toHaveLength(0);
    expectSecurityHeaders(res);
  });

  it.each([
    ["token revocado", { id: "u1", role: "admin", revoked: true }],
    ["token sin id", { id: "", role: "admin", revoked: false }],
    ["token con rol desconocido", { id: "u1", role: "guest", revoked: false }],
  ])(
    "redirige /dashboard/business con %s a /, aplica no-store y limpia cookies",
    async (_label, token) => {
      getTokenMock.mockResolvedValueOnce(token);
      const req = new NextRequest("http://localhost:3000/dashboard/business", {
        headers: {
          cookie:
            "next-auth.session-token=bad; __Secure-next-auth.session-token=bad-sec; next-auth.session-token.1=part1",
        },
      });

      const res = await proxy(req);
      const setCookies = getSetCookieHeaders(res);

      expect(res.status).toBe(307);
      expect(res.headers.get("location")).toBe("http://localhost:3000/");
      expect(res.headers.get("Cache-Control")).toBe("no-store");
      expectSecurityHeaders(res);

      expectCookieCleared(setCookies, "next-auth.session-token", false);
      expectCookieCleared(setCookies, "__Secure-next-auth.session-token", true);
      expectCookieCleared(setCookies, "next-auth.session-token.1", false);
    },
  );

  it.each([
    ["superAdmin", "http://localhost:3000/dashboard/admin/metrics"],
    ["admin", "http://localhost:3000/dashboard/business"],
    ["employee", "http://localhost:3000/dashboard/employee/sales"],
  ])("redirige /dashboard raíz para %s hacia %s", async (role, expectedLocation) => {
    getTokenMock.mockResolvedValueOnce({ id: "u1", role, revoked: false });
    const req = new NextRequest("http://localhost:3000/dashboard");

    const res = await proxy(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(expectedLocation);
    expectSecurityHeaders(res);
  });

  it.each([
    ["employee en /dashboard/admin/metrics", "employee", "/dashboard/admin/metrics", "/dashboard/employee/sales"],
    ["admin en /dashboard/admin/metrics", "admin", "/dashboard/admin/metrics", "/dashboard/business"],
    ["employee en /dashboard/business", "employee", "/dashboard/business", "/dashboard/employee/sales"],
    ["superAdmin en /dashboard/business", "superAdmin", "/dashboard/business", "/dashboard/admin/metrics"],
    ["admin en /dashboard/employee/sales", "admin", "/dashboard/employee/sales", "/dashboard/business"],
  ])(
    "impide acceso cruzado (%s) redirigiendo al panel propio",
    async (_label, role, requestedPath, expectedPath) => {
      getTokenMock.mockResolvedValueOnce({ id: "u1", role, revoked: false });
      const req = new NextRequest(`http://localhost:3000${requestedPath}`);

      const res = await proxy(req);

      expect(res.status).toBe(307);
      expect(res.headers.get("location")).toBe(`http://localhost:3000${expectedPath}`);
      expectSecurityHeaders(res);
    },
  );
});
