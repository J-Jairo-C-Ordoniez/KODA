"use client";

import { useState, useEffect, useRef } from "react";
import { useSession, signOut } from "next-auth/react";
import { cn } from "@/shared/utils/cn";
import UserAvatar from "@/shared/components/UserAvatar";
import UserAccountMenu from "@/features/dashboard/business/components/sidebar/UserAccountMenu";
import PersonalizationModal from "@/features/dashboard/business/components/sidebar/PersonalizationModal";
import ProfileModal from "@/features/dashboard/business/components/sidebar/ProfileModal";
import SubscriptionModal from "@/features/dashboard/business/components/sidebar/SubscriptionModal";

interface MobileUserMenuProps {
  planName?: string;
}

export default function MobileUserMenu({ planName = "Sin plan" }: MobileUserMenuProps) {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [isPersonalizationOpen, setIsPersonalizationOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSubscriptionOpen, setIsSubscriptionOpen] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const userName = session?.user?.name ?? "Usuario";
  const userEmail = session?.user?.email ?? "";
  const userImage = session?.user?.image;
  const tenantSlug = session?.user?.tenantSlug;
  const storeUrl = tenantSlug ? `/${tenantSlug}` : "/";
  const avatarSeed = userEmail || userName;

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setIsVisible(true));
      });
    } else {
      setIsVisible(false);
      const t = setTimeout(() => setShouldRender(false), 200);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen]);

  const handleSignOut = async () => {
    setIsOpen(false);
    await signOut({ callbackUrl: "/" });
  };

  return (
    <div className="fixed top-4 left-4 z-[110] lg:hidden">
      {shouldRender && (
        <div
          ref={menuRef}
          role="menu"
          className={cn(
            "absolute top-full left-0 mt-2 w-72 overflow-hidden rounded-3xl border border-primary/[0.06] bg-background shadow-[0_14px_38px_rgba(9,9,11,0.10)]",
            "origin-top-left transition-all duration-200",
            isVisible
              ? "translate-y-0 scale-100 opacity-100"
              : "-translate-y-2 scale-95 opacity-0"
          )}
        >
          <UserAccountMenu
            userName={userName}
            userPlan={planName}
            avatarSeed={avatarSeed}
            userImage={userImage}
            storeUrl={storeUrl}
            onOpenPersonalization={() => setIsPersonalizationOpen(true)}
            onOpenProfile={() => setIsProfileOpen(true)}
            onOpenSubscription={() => setIsSubscriptionOpen(true)}
            onClose={() => setIsOpen(false)}
            onSignOut={handleSignOut}
          />
        </div>
      )}

      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label="Menú de usuario"
        className={cn(
          "flex cursor-pointer items-center justify-center rounded-full outline-offset-2 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-accent",
          isOpen ? "scale-105 ring-2 ring-primary/15" : "hover:scale-105 active:scale-95"
        )}
      >
        <UserAvatar
          name={avatarSeed}
          src={userImage}
          size={38}
          shape="circle"
          interactive={false}
        />
      </button>

      <PersonalizationModal
        isOpen={isPersonalizationOpen}
        onClose={() => setIsPersonalizationOpen(false)}
      />

      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
      />

      <SubscriptionModal
        isOpen={isSubscriptionOpen}
        onClose={() => setIsSubscriptionOpen(false)}
      />
    </div>
  );
}
