"use client";

import { useState } from "react";
import { FileTextIcon, StackIcon } from "@phosphor-icons/react";
import DashboardSidebar from "@/shared/components/dashboard-menu/DashboardSidebar";
import ProfileModal from "@/shared/components/dashboard-menu/profile/ProfileModal";
import { superAdminNavItems } from "@/features/super-admin/components/Aside/data/navItems";
import AdminPersonalizationModal from "@/features/super-admin/components/Aside/modals/AdminPersonalizationModal";
import AdminPlansModal from "@/features/super-admin/components/Aside/modals/AdminPlansModal";
import AdminLegalModal from "@/features/super-admin/components/Aside/modals/AdminLegalModal";

export default function Sidebar() {
  const [isPlansOpen, setIsPlansOpen] = useState(false);
  const [isLegalOpen, setIsLegalOpen] = useState(false);

  return (
    <DashboardSidebar
      navItems={superAdminNavItems}
      userSubtitle="Super Admin"
      ariaLabel="Navegación de administración"
      showStoreLink={false}
      showHelpLink={false}
      extraMenuItems={[
        {
          label: "Planes",
          icon: StackIcon,
          onClick: () => setIsPlansOpen(true),
        },
        {
          label: "Legal",
          icon: FileTextIcon,
          onClick: () => setIsLegalOpen(true),
        },
      ]}
      renderPersonalizationModal={(props) => <AdminPersonalizationModal {...props} />}
      renderProfileModal={(props) => <ProfileModal {...props} />}
      extraModals={
        <>
          <AdminPlansModal isOpen={isPlansOpen} onClose={() => setIsPlansOpen(false)} />
          <AdminLegalModal isOpen={isLegalOpen} onClose={() => setIsLegalOpen(false)} />
        </>
      }
    />
  );
}
