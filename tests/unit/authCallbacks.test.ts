import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Session, User } from "next-auth";
import type { JWT } from "next-auth/jwt";

const getUserTokenVersionMock = vi.fn();

vi.mock("@/backend/crossCutting/auth/repositories/auth.repository", () => ({
  default: {
    getUserTokenVersion: getUserTokenVersionMock,
  },
}));

vi.mock("@/backend/crossCutting/auth/services/auth.service", () => ({
  default: {
    authenticateUser: vi.fn(),
  },
}));

vi.mock("@/backend/utils/rateLimiter", () => ({
  checkRateLimit: vi.fn(),
  consumeRateLimit: vi.fn(),
  resetRateLimit: vi.fn(),
}));

const { authOptions } = await import("@/lib/auth");

const jwtCallback = authOptions.callbacks!.jwt!;
const sessionCallback = authOptions.callbacks!.session!;

function createBaseToken(overrides: Partial<JWT> = {}): JWT {
  return {
    id: "user-1",
    tenantId: "tenant-1",
    role: "admin",
    tenantSlug: "mi-tienda",
    tokenVersion: 1,
    revoked: false,
    suspended: false,
    ...overrides,
  };
}

function createBaseSession(): Session {
  return {
    expires: "2027-12-31T00:00:00.000Z",
    user: {
      id: "user-1",
      tenantId: "tenant-1",
      role: "admin",
      tenantSlug: "mi-tienda",
      name: "Usuario Prueba",
      email: "prueba@example.com",
    },
  };
}

describe("authOptions callbacks — validación e invalidación de sesión", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("jwt callback", () => {
    it("inicializa el token con datos del usuario al iniciar sesión", async () => {
      const user = {
        id: "user-42",
        tenantId: "tenant-9",
        role: "employee",
        tenantSlug: "tienda-demo",
        tokenVersion: 3,
      } as User;

      const result = await jwtCallback({
        token: {} as JWT,
        user,
        account: null,
        trigger: "signIn",
      });

      expect(result).toMatchObject({
        id: "user-42",
        tenantId: "tenant-9",
        role: "employee",
        tenantSlug: "tienda-demo",
        tokenVersion: 3,
        revoked: false,
        suspended: false,
      });
      expect(getUserTokenVersionMock).not.toHaveBeenCalled();
    });

    it("retorna temprano sin consultar BD si el token no tiene id o ya está revocado", async () => {
      const noIdToken = createBaseToken({ id: "" });
      const revokedToken = createBaseToken({ revoked: true });

      expect(
        await jwtCallback({ token: noIdToken, user: undefined as never, account: null }),
      ).toEqual(noIdToken);
      expect(
        await jwtCallback({ token: revokedToken, user: undefined as never, account: null }),
      ).toEqual(revokedToken);
      expect(getUserTokenVersionMock).not.toHaveBeenCalled();
    });

    it.each([
      ["rol desconocido", "superUser"],
      ["rol vacío", ""],
    ])("revoca el token cuando tiene %s", async (_label, role) => {
      const result = await jwtCallback({
        token: createBaseToken({ role }),
        user: undefined as never,
        account: null,
      });

      expect(result).toMatchObject({
        id: "",
        tenantId: null,
        role: "",
        tenantSlug: null,
        revoked: true,
        suspended: false,
      });
      expect(getUserTokenVersionMock).not.toHaveBeenCalled();
    });

    it("marca revoked y suspended cuando el tenant de un admin está suspendido", async () => {
      getUserTokenVersionMock.mockResolvedValueOnce({
        tokenVersion: 1,
        tenant: { status: "suspended" },
      });

      const result = await jwtCallback({
        token: createBaseToken({ role: "admin", tokenVersion: 1 }),
        user: undefined as never,
        account: null,
      });

      expect(result).toMatchObject({
        id: "",
        tenantId: null,
        role: "",
        tenantSlug: null,
        revoked: true,
        suspended: true,
      });
    });

    it("no suspende a superAdmin aunque el tenant asociado tenga status suspended", async () => {
      getUserTokenVersionMock.mockResolvedValueOnce({
        tokenVersion: 1,
        tenant: { status: "suspended" },
      });

      const result = await jwtCallback({
        token: createBaseToken({ role: "superAdmin", tokenVersion: 1 }),
        user: undefined as never,
        account: null,
      });

      expect(result.revoked).toBe(false);
      expect(result.suspended).toBe(false);
      expect(result.role).toBe("superAdmin");
    });

    it("revoca el token si el usuario ya no existe o cambió tokenVersion", async () => {
      getUserTokenVersionMock.mockResolvedValueOnce(null);
      const missingUserResult = await jwtCallback({
        token: createBaseToken({ tokenVersion: 1 }),
        user: undefined as never,
        account: null,
      });
      expect(missingUserResult).toMatchObject({
        id: "",
        role: "",
        revoked: true,
        suspended: false,
      });

      getUserTokenVersionMock.mockResolvedValueOnce({
        tokenVersion: 2,
        tenant: { status: "active" },
      });
      const mismatchResult = await jwtCallback({
        token: createBaseToken({ tokenVersion: 1 }),
        user: undefined as never,
        account: null,
      });
      expect(mismatchResult).toMatchObject({
        id: "",
        role: "",
        revoked: true,
        suspended: false,
      });
    });

    it("conserva el token cuando el repositorio confirma el mismo tokenVersion y tenant activo", async () => {
      getUserTokenVersionMock.mockResolvedValueOnce({
        tokenVersion: 1,
        tenant: { status: "active" },
      });

      const result = await jwtCallback({
        token: createBaseToken({ tokenVersion: 1 }),
        user: undefined as never,
        account: null,
      });

      expect(result.id).toBe("user-1");
      expect(result.role).toBe("admin");
      expect(result.revoked).toBe(false);
      expect(result.suspended).toBe(false);
    });

    it("no lanza error si falla la consulta de tokenVersion en BD", async () => {
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      getUserTokenVersionMock.mockRejectedValueOnce(new Error("DB timeout"));

      const result = await jwtCallback({
        token: createBaseToken({ tokenVersion: 1 }),
        user: undefined as never,
        account: null,
      });

      expect(result.id).toBe("user-1");
      expect(result.revoked).toBe(false);
      expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe("session callback", () => {
    it("limpia los datos del usuario y propaga suspended cuando el token está revocado", async () => {
      const result = await sessionCallback({
        session: createBaseSession(),
        token: createBaseToken({ revoked: true, suspended: true }),
        user: undefined as never,
        newSession: undefined,
        trigger: "update",
      });

      expect(result.user).toMatchObject({
        id: "",
        tenantId: null,
        role: "",
        tenantSlug: null,
        suspended: true,
      });
    });

    it("limpia los datos del usuario cuando el token no tiene id", async () => {
      const result = await sessionCallback({
        session: createBaseSession(),
        token: createBaseToken({ id: "", revoked: false, suspended: false }),
        user: undefined as never,
        newSession: undefined,
        trigger: "update",
      });

      expect(result.user).toMatchObject({
        id: "",
        tenantId: null,
        role: "",
        tenantSlug: null,
        suspended: false,
      });
    });

    it("propaga la identidad del token cuando es válido", async () => {
      const result = await sessionCallback({
        session: createBaseSession(),
        token: createBaseToken({
          id: "emp-7",
          tenantId: "tenant-3",
          role: "employee",
          tenantSlug: "boutique-centro",
        }),
        user: undefined as never,
        newSession: undefined,
        trigger: "update",
      });

      expect(result.user).toMatchObject({
        id: "emp-7",
        tenantId: "tenant-3",
        role: "employee",
        tenantSlug: "boutique-centro",
      });
    });
  });
});
