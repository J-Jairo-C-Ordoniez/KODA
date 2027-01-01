export const VALID_DASHBOARD_ROLES = [
  "superAdmin",
  "admin",
  "employee",
] as const;

export type DashboardRole = (typeof VALID_DASHBOARD_ROLES)[number];

export function isValidDashboardRole(role?: string | null): role is DashboardRole {
  return (
    typeof role === "string" &&
    VALID_DASHBOARD_ROLES.includes(role as DashboardRole)
  );
}

/**
 * Devuelve la ruta inicial del panel según el rol del usuario.
 * Si el rol no corresponde a ningún panel válido, retorna "/auth/login"
 * para evitar bucles de redirección entre "/" y "/dashboard".
 */
export function getDashboardHomeByRole(role?: string | null): string {
  switch (role) {
    case "superAdmin":
      return "/dashboard/admin/metrics";
    case "admin":
      return "/dashboard/business";
    case "employee":
      return "/dashboard/employee/sales";
    default:
      return "/auth/login";
  }
}
