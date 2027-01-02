import { describe, expect, it } from "vitest";
import {
  getDashboardHomeByRole,
  isValidDashboardRole,
  VALID_DASHBOARD_ROLES,
} from "@/lib/dashboardRoutes";

describe("dashboardRoutes — validación de roles y redirecciones", () => {
  it("expone exactamente los tres roles válidos de dashboard", () => {
    expect(VALID_DASHBOARD_ROLES).toEqual(["superAdmin", "admin", "employee"]);
  });

  describe("isValidDashboardRole", () => {
    it.each(["superAdmin", "admin", "employee"])(
      "acepta el rol válido '%s'",
      (role) => {
        expect(isValidDashboardRole(role)).toBe(true);
      },
    );

    it.each([
      ["rol desconocido", "owner"],
      ["rol genérico", "user"],
      ["mayúsculas distintas", "ADMIN"],
      ["con espacios alrededor", " admin "],
      ["cadena vacía", ""],
      ["solo espacios", "   "],
      ["null", null],
      ["undefined", undefined],
    ])("rechaza %s", (_label, value) => {
      expect(isValidDashboardRole(value)).toBe(false);
    });
  });

  describe("getDashboardHomeByRole", () => {
    it("resuelve /dashboard/admin/metrics para superAdmin", () => {
      expect(getDashboardHomeByRole("superAdmin")).toBe("/dashboard/admin/metrics");
    });

    it("resuelve /dashboard/business para admin", () => {
      expect(getDashboardHomeByRole("admin")).toBe("/dashboard/business");
    });

    it("resuelve /dashboard/employee/sales para employee", () => {
      expect(getDashboardHomeByRole("employee")).toBe("/dashboard/employee/sales");
    });

    it.each([
      ["rol desconocido", "customer"],
      ["cadena vacía", ""],
      ["null", null],
      ["undefined", undefined],
    ])("devuelve /auth/login para %s para evitar bucles de redirección", (_label, value) => {
      expect(getDashboardHomeByRole(value)).toBe("/auth/login");
    });
  });
});
