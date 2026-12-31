"use client";

import { useState } from "react";
import { FileTextIcon, StackIcon } from "@phosphor-icons/react";
import DashboardMobileUserMenu from "@/shared/components/dashboard-menu/DashboardMobileUserMenu";
import ProfileModal from "@/shared/components/dashboard-menu/profile/ProfileModal";
import AdminPersonalizationModal from "@/features/super-admin/components/Aside/modals/AdminPersonalizationModal";
import AdminPlansModal from "@/features/super-admin/components/Aside/modals/AdminPlansModal";
import AdminLegalModal from "@/features/super-admin/components/Aside/modals/AdminLegalModal";

export default function MobileUserMenu() {
  const [isPlansOpen, setIsPlansOpen] = useState(false);
  const [isLegalOpen, setIsLegalOpen] = useState(false);

  return (
    <DashboardMobileUserMenu
      userSubtitle="Super Admin"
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
