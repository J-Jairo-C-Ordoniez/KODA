"use client";

import { useState } from "react";
import { PaintBrushIcon } from "@phosphor-icons/react";
import AccountDialog from "@/shared/components/dashboard-menu/account/AccountDialog";
import AppearanceTab from "@/shared/components/dashboard-menu/appearance/AppearanceTab";

type TabId = "appearance";

interface EmployeePersonalizationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const NAV_GROUPS: Array<{
  title: string;
  items: Array<{ id: TabId; label: string; icon: React.ElementType }>;
}> = [
  {
    title: "Sistema",
    items: [{ id: "appearance", label: "Preferencias visuales", icon: PaintBrushIcon }],
  },
];

export default function EmployeePersonalizationModal({
  isOpen,
  onClose,
}: EmployeePersonalizationModalProps) {
  const [activeTab, setActiveTab] = useState<TabId>("appearance");

  return (
    <AccountDialog
      title="Personalización"
      isOpen={isOpen}
      onClose={onClose}
      groups={NAV_GROUPS}
      activeTab={activeTab}
      onTabChange={(tab) => setActiveTab(tab as TabId)}
    >
      {activeTab === "appearance" && <AppearanceTab />}
    </AccountDialog>
  );
}
