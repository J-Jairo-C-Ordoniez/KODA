"use client";

import DashboardSidebar from "@/shared/components/dashboard-menu/DashboardSidebar";
import ProfileModal from "@/shared/components/dashboard-menu/profile/ProfileModal";
import { employeeNavItems } from "@/features/dashboard/employee/components/sidebar/data/navItems";
import EmployeePersonalizationModal from "@/features/dashboard/employee/components/sidebar/sections/personalization/EmployeePersonalizationModal";

export default function EmployeeSidebar() {
  return (
    <DashboardSidebar
      navItems={employeeNavItems}
      userSubtitle="Empleado"
      ariaLabel="Navegación de empleado"
      renderPersonalizationModal={(props) => <EmployeePersonalizationModal {...props} />}
      renderProfileModal={(props) => <ProfileModal {...props} />}
    />
  );
}
