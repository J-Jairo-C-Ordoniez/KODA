"use client";

import DashboardTabBar from "@/shared/components/dashboard-menu/DashboardTabBar";
import { employeeNavItems } from "@/features/dashboard/employee/components/sidebar/data/navItems";

export default function EmployeeTabBar() {
  return <DashboardTabBar navItems={employeeNavItems} />;
}
