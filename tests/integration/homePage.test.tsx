import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "../utils/render";

const getServerSessionMock = vi.fn();
const redirectMock = vi.fn((url: string): never => {
  throw new Error(`NEXT_REDIRECT:${url}`);
});
const signOutMock = vi.fn();

vi.mock("next-auth/next", () => ({
  getServerSession: (...args: unknown[]) => getServerSessionMock(...args),
}));

vi.mock("next/navigation", () => ({
  redirect: (url: string) => redirectMock(url),
}));

vi.mock("next-auth/react", () => ({
  signOut: (...args: unknown[]) => signOutMock(...args),
}));

vi.mock("@/lib/auth", () => ({
  authOptions: { providers: [] },
}));

vi.mock("@gsap/react", () => ({
  useGSAP: () => {},
}));

vi.mock("gsap", () => ({
  default: {
    registerPlugin: vi.fn(),
    set: vi.fn(),
    timeline: vi.fn(() => ({
      to: vi.fn().mockReturnThis(),
      fromTo: vi.fn().mockReturnThis(),
      play: vi.fn(),
      reverse: vi.fn(),
      kill: vi.fn(),
    })),
    utils: { selector: () => () => [] },
  },
  gsap: {
    registerPlugin: vi.fn(),
    set: vi.fn(),
    timeline: vi.fn(() => ({
      to: vi.fn().mockReturnThis(),
      fromTo: vi.fn().mockReturnThis(),
      play: vi.fn(),
      reverse: vi.fn(),
      kill: vi.fn(),
    })),
  },
}));

vi.mock("gsap/ScrollTrigger", () => ({
  ScrollTrigger: {},
}));

const { default: Home } = await import("@/app/page");

describe("Integración — Home() y resolución de sesión", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renderiza LandingPage sin cerrar sesión para visitante sin sesión (TC-H01)", async () => {
    getServerSessionMock.mockResolvedValueOnce(null);

    const element = await Home();
    render(element);

    expect(redirectMock).not.toHaveBeenCalled();
    expect(signOutMock).not.toHaveBeenCalled();
    expect(
      await screen.findByRole("list", { name: "Planes disponibles en KODA" }),
    ).toBeInTheDocument();
  });

  it.each([
    ["superAdmin", "/dashboard/admin/metrics"],
    ["admin", "/dashboard/business"],
    ["employee", "/dashboard/employee/sales"],
  ])("redirige sesión válida de %s hacia %s", async (role, expectedPath) => {
    getServerSessionMock.mockResolvedValueOnce({
      user: {
        id: "user-1",
        role,
        tenantId: role === "superAdmin" ? null : "tenant-1",
      },
    });

    await expect(Home()).rejects.toThrow(`NEXT_REDIRECT:${expectedPath}`);
    expect(redirectMock).toHaveBeenCalledTimes(1);
    expect(redirectMock).toHaveBeenCalledWith(expectedPath);
    expect(signOutMock).not.toHaveBeenCalled();
  });

  it.each([
    ["rol desconocido", { user: { id: "user-1", role: "owner" } }],
    ["rol vacío", { user: { id: "user-1", role: "" } }],
    [
      "sesión revocada según contrato de auth.ts (id y role vacíos)",
      { user: { id: "", role: "", tenantId: null, tenantSlug: null, suspended: false } },
    ],
  ])(
    "renderiza LandingPage y activa ClearInvalidSession ante %s",
    async (_label, sessionPayload) => {
      getServerSessionMock.mockResolvedValueOnce(sessionPayload);

      const element = await Home();
      render(element);

      expect(redirectMock).not.toHaveBeenCalled();
      expect(signOutMock).toHaveBeenCalledTimes(1);
      expect(signOutMock).toHaveBeenCalledWith({ redirect: false });
      expect(
        await screen.findByRole("list", { name: "Planes disponibles en KODA" }),
      ).toBeInTheDocument();
    },
  );

  it("registra el error y limpia sesión sin romper la landing si getServerSession falla (H-02)", async () => {
    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const sessionError = new Error("SESSION_LOOKUP_FAILED");
    getServerSessionMock.mockRejectedValueOnce(sessionError);

    const element = await Home();
    render(element);

    expect(consoleErrorSpy).toHaveBeenCalledWith("[HOME_SESSION_ERROR]", sessionError);
    expect(redirectMock).not.toHaveBeenCalled();
    expect(signOutMock).toHaveBeenCalledTimes(1);
    expect(signOutMock).toHaveBeenCalledWith({ redirect: false });
    expect(
      await screen.findByRole("list", { name: "Planes disponibles en KODA" }),
    ).toBeInTheDocument();

    consoleErrorSpy.mockRestore();
  });
});
