"use client";

import { useState } from "react";
import {
  ImagesIcon,
  PaintBrushIcon,
  StorefrontIcon,
} from "@phosphor-icons/react";
import StoreIdentityTab from "@/features/dashboard/business/components/sidebar/sections/personalization/ui/StoreIdentityTab";
import StoreHeroTab from "@/features/dashboard/business/components/sidebar/sections/personalization/ui/StoreHeroTab";
import AppearanceTab from "@/features/dashboard/business/components/sidebar/sections/personalization/ui/AppearanceTab";
import AccountDialog from "@/features/dashboard/business/components/sidebar/ui/AccountDialog";

type TabId = "identity" | "hero" | "appearance";

interface PersonalizationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const NAV_GROUPS: Array<{
  title: string;
  items: Array<{ id: TabId; label: string; icon: React.ElementType }>;
}> = [
  {
    title: "Tienda",
    items: [
      { id: "identity", label: "Identidad", icon: StorefrontIcon },
      { id: "hero", label: "Portada", icon: ImagesIcon },
    ],
  },
  {
    title: "Sistema",
    items: [{ id: "appearance", label: "Preferencias visuales", icon: PaintBrushIcon }],
  },
];

export default function PersonalizationModal({
  isOpen,
  onClose,
}: PersonalizationModalProps) {
  const [activeTab, setActiveTab] = useState<TabId>("identity");

  return (
    <AccountDialog
      title="Personalización"
      isOpen={isOpen}
      onClose={onClose}
      groups={NAV_GROUPS}
      activeTab={activeTab}
      onTabChange={(tab) => setActiveTab(tab as TabId)}
    >
      {activeTab === "identity" && <StoreIdentityTab />}
      {activeTab === "hero" && <StoreHeroTab />}
      {activeTab === "appearance" && <AppearanceTab />}
    </AccountDialog>
  );
}
