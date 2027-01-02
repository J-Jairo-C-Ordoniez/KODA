import { describe, expect, it } from "vitest";
import { formatCurrency, formatPlanInterval } from "@/lib/formatters";

describe("formatters usados por HOME", () => {
  describe("formatPlanInterval", () => {
    it.each([
      ["mes", "/mes"],
      ["mensual", "/mes"],
      ["month", "/mes"],
      ["monthly", "/mes"],
      ["/mensual", "/mes"],
      ["  MONTH  ", "/mes"],
      ["anual", "/año"],
      ["año", "/año"],
      ["year", "/año"],
      ["yearly", "/año"],
      ["semanal", "/semana"],
      ["week", "/semana"],
      ["weekly", "/semana"],
      ["trimestral", "/trimestral"],
      ["", "/mes"],
      [null, "/mes"],
      [undefined, "/mes"],
    ])("convierte %s en %s", (input, expected) => {
      expect(formatPlanInterval(input)).toBe(expected);
    });
  });

  describe("formatCurrency", () => {
    it("retorna '$ 0' para null o undefined", () => {
      expect(formatCurrency(null)).toBe("$ 0");
      expect(formatCurrency(undefined)).toBe("$ 0");
    });

    it("formatea montos positivos en pesos colombianos sin decimales", () => {
      const formatted = formatCurrency(49000);
      expect(formatted).toContain("49.000");
      expect(formatted).toContain("$");
    });
  });
});
