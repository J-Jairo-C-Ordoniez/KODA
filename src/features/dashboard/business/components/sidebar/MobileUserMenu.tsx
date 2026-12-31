"use client";

import DashboardMobileUserMenu from "@/shared/components/dashboard-menu/DashboardMobileUserMenu";
import ProfileModal from "@/shared/components/dashboard-menu/profile/ProfileModal";
import PersonalizationModal from "@/features/dashboard/business/components/sidebar/sections/personalization/PersonalizationModal";
import SubscriptionModal from "@/features/dashboard/business/components/sidebar/sections/subscription/SubscriptionModal";

interface MobileUserMenuProps {
  planName?: string;
}

export default function MobileUserMenu({ planName = "Sin plan" }: MobileUserMenuProps) {
  return (
    <DashboardMobileUserMenu
      userSubtitle={planName}
      renderPersonalizationModal={(props) => <PersonalizationModal {...props} />}
      renderProfileModal={(props) => <ProfileModal {...props} />}
      renderSubscriptionModal={(props) => <SubscriptionModal {...props} />}
    />
  );
}
