"use client";

import DashboardMobileUserMenu from "@/shared/components/dashboard-menu/DashboardMobileUserMenu";
import ProfileModal from "@/shared/components/dashboard-menu/profile/ProfileModal";
import EmployeePersonalizationModal from "@/features/dashboard/employee/components/sidebar/sections/personalization/EmployeePersonalizationModal";

export default function EmployeeMobileUserMenu() {
  return (
    <DashboardMobileUserMenu
      userSubtitle="Empleado"
      renderPersonalizationModal={(props) => <EmployeePersonalizationModal {...props} />}
      renderProfileModal={(props) => <ProfileModal {...props} />}
    />
  );
}
