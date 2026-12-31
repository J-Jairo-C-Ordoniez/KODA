"use client";

import { useState, useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { useSession, signOut } from "next-auth/react";
import { gsap } from "gsap";
import { cn } from "@/shared/utils/cn";
import UserAvatar from "@/shared/components/UserAvatar";
import UserAccountMenu, {
  type AccountExtraMenuItem,
} from "@/shared/components/dashboard-menu/account/UserAccountMenu";

interface DashboardMobileUserMenuProps {
  userSubtitle: string;
  showStoreLink?: boolean;
  showHelpLink?: boolean;
  extraMenuItems?: AccountExtraMenuItem[];
  extraModals?: ReactNode;
  renderPersonalizationModal: (props: { isOpen: boolean; onClose: () => void }) => ReactNode;
  renderProfileModal: (props: { isOpen: boolean; onClose: () => void }) => ReactNode;
  renderSubscriptionModal?: (props: { isOpen: boolean; onClose: () => void }) => ReactNode;
}

export default function DashboardMobileUserMenu({
  userSubtitle,
  showStoreLink = true,
  showHelpLink = true,
  extraMenuItems,
  extraModals,
  renderPersonalizationModal,
  renderProfileModal,
  renderSubscriptionModal,
}: DashboardMobileUserMenuProps) {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [isPersonalizationOpen, setIsPersonalizationOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSubscriptionOpen, setIsSubscriptionOpen] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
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
    }
  }, [isOpen]);

  useLayoutEffect(() => {
    if (!shouldRender || !menuRef.current) return;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = prefersReducedMotion ? 0 : 0.22;
    const context = gsap.context(() => {
      if (isOpen) {
        gsap.fromTo(
          menuRef.current,
          { autoAlpha: 0, y: -10, scale: 0.96 },
          { autoAlpha: 1, y: 0, scale: 1, duration, ease: "power3.out" }
        );
      } else {
        gsap.to(menuRef.current, {
          autoAlpha: 0,
          y: -6,
          scale: 0.98,
          duration,
          ease: "power2.in",
          onComplete: () => setShouldRender(false),
        });
      }
    }, menuRef);

    return () => context.revert();
  }, [isOpen, shouldRender]);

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
    <div className="fixed top-4 left-4 z-1000 lg:hidden">
      {shouldRender && (
        <div
          ref={menuRef}
          id="mobile-user-account-menu"
          role="menu"
          aria-label="Menú de cuenta"
          className="absolute top-full left-0 mt-2 w-72 origin-top-left overflow-hidden rounded-3xl border border-primary/10 bg-[#f8f7f3] shadow-[0_20px_60px_rgba(9,9,11,0.14)]"
        >
          <UserAccountMenu
            userName={userName}
            userSubtitle={userSubtitle}
            avatarSeed={avatarSeed}
            userImage={userImage}
            storeUrl={storeUrl}
            showStoreLink={showStoreLink}
            showHelpLink={showHelpLink}
            extraMenuItems={extraMenuItems}
            onOpenPersonalization={() => setIsPersonalizationOpen(true)}
            onOpenProfile={() => setIsProfileOpen(true)}
            onOpenSubscription={
              renderSubscriptionModal ? () => setIsSubscriptionOpen(true) : undefined
            }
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
        aria-controls="mobile-user-account-menu"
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

      {renderPersonalizationModal({
        isOpen: isPersonalizationOpen,
        onClose: () => setIsPersonalizationOpen(false),
      })}

      {renderProfileModal({
        isOpen: isProfileOpen,
        onClose: () => setIsProfileOpen(false),
      })}

      {renderSubscriptionModal?.({
        isOpen: isSubscriptionOpen,
        onClose: () => setIsSubscriptionOpen(false),
      })}

      {extraModals}
    </div>
  );
}
