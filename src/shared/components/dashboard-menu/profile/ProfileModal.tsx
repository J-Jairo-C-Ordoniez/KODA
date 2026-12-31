"use client";

import { useState } from "react";
import { ShieldCheckIcon, UserCircleIcon } from "@phosphor-icons/react";
import ProfileInfoTab from "@/shared/components/dashboard-menu/profile/ProfileInfoTab";
import ProfileSecurityTab from "@/shared/components/dashboard-menu/profile/ProfileSecurityTab";
import AccountDialog from "@/shared/components/dashboard-menu/account/AccountDialog";

type TabId = "info" | "security";

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const NAV_GROUPS: Array<{
  title: string;
  items: Array<{ id: TabId; label: string; icon: React.ElementType }>;
}> = [
  {
    title: "Cuenta",
    items: [
      { id: "info", label: "Datos personales", icon: UserCircleIcon },
      { id: "security", label: "Seguridad", icon: ShieldCheckIcon },
    ],
  },
];

export default function ProfileModal({ isOpen, onClose }: ProfileModalProps) {
  const [activeTab, setActiveTab] = useState<TabId>("info");

  return (
    <AccountDialog
      title="Perfil"
      isOpen={isOpen}
      onClose={onClose}
      groups={NAV_GROUPS}
      activeTab={activeTab}
      onTabChange={(tab) => setActiveTab(tab as TabId)}
    >
      {activeTab === "info" && <ProfileInfoTab />}
      {activeTab === "security" && <ProfileSecurityTab />}
    </AccountDialog>
  );
}
