"use client";

import DashboardTabBar from "@/shared/components/dashboard-menu/DashboardTabBar";
import { businessNavItems } from "@/features/dashboard/business/components/sidebar/data/navItems";

export default function BusinessBottomNav() {
  return <DashboardTabBar navItems={businessNavItems} />;
}
