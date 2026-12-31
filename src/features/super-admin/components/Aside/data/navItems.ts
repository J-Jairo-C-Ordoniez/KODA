import {
  GlobeHemisphereWestIcon,
  HouseIcon,
  StorefrontIcon,
} from "@phosphor-icons/react";
import type { DashboardNavItem } from "@/shared/components/dashboard-menu/types";

export const superAdminNavItems: DashboardNavItem[] = [
  { id: "summary", label: "Resumen", href: "/dashboard/admin/metrics", icon: HouseIcon },
  { id: "ecosystem", label: "Ecosistema", href: "/dashboard/admin/eco", icon: GlobeHemisphereWestIcon },
  { id: "businesses", label: "Negocios", href: "/dashboard/admin/billing", icon: StorefrontIcon },
];
