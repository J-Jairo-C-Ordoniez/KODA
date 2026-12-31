"use client";

import DashboardTabBar from "@/shared/components/dashboard-menu/DashboardTabBar";
import { superAdminNavItems } from "@/features/super-admin/components/Aside/data/navItems";

export default function AdminBottomNav() {
  return <DashboardTabBar navItems={superAdminNavItems} />;
}
