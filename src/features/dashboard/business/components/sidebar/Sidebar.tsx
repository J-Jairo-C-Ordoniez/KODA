"use client";

import DashboardSidebar from "@/shared/components/dashboard-menu/DashboardSidebar";
import ProfileModal from "@/shared/components/dashboard-menu/profile/ProfileModal";
import { businessNavItems } from "@/features/dashboard/business/components/sidebar/data/navItems";
import PersonalizationModal from "@/features/dashboard/business/components/sidebar/sections/personalization/PersonalizationModal";
import SubscriptionModal from "@/features/dashboard/business/components/sidebar/sections/subscription/SubscriptionModal";

interface SidebarProps {
  planName?: string;
}

export default function Sidebar({ planName = "Sin plan" }: SidebarProps) {
  return (
    <DashboardSidebar
      navItems={businessNavItems}
      userSubtitle={planName}
      ariaLabel="Navegación principal"
      renderPersonalizationModal={(props) => <PersonalizationModal {...props} />}
      renderProfileModal={(props) => <ProfileModal {...props} />}
      renderSubscriptionModal={(props) => <SubscriptionModal {...props} />}
    />
  );
}
