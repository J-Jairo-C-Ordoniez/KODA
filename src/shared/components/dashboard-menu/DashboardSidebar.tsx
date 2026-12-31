"use client";

import { useState, useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { DotsThreeIcon } from "@phosphor-icons/react";
import { gsap } from "gsap";
import { cn } from "@/shared/utils/cn";
import Logo from "@/shared/components/Logo";
import UserAvatar from "@/shared/components/UserAvatar";
import UserAccountMenu, {
  type AccountExtraMenuItem,
} from "@/shared/components/dashboard-menu/account/UserAccountMenu";
import type { DashboardNavItem } from "@/shared/components/dashboard-menu/types";
import {
  applyVisualPreferences,
  useUiPreferencesStore,
} from "@/store/useUiPreferencesStore";

interface DashboardSidebarProps {
  navItems: DashboardNavItem[];
  userSubtitle: string;
  ariaLabel?: string;
  showStoreLink?: boolean;
  showHelpLink?: boolean;
  extraMenuItems?: AccountExtraMenuItem[];
  extraModals?: ReactNode;
  renderPersonalizationModal: (props: { isOpen: boolean; onClose: () => void }) => ReactNode;
  renderProfileModal: (props: { isOpen: boolean; onClose: () => void }) => ReactNode;
  renderSubscriptionModal?: (props: { isOpen: boolean; onClose: () => void }) => ReactNode;
}

export default function DashboardSidebar({
  navItems,
  userSubtitle,
  ariaLabel = "Navegación principal",
  showStoreLink = true,
  showHelpLink = true,
  extraMenuItems,
  extraModals,
  renderPersonalizationModal,
  renderProfileModal,
  renderSubscriptionModal,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [isPersonalizationOpen, setIsPersonalizationOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSubscriptionOpen, setIsSubscriptionOpen] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const { accent, fontScale, sidebarMode } = useUiPreferencesStore();

  useEffect(() => {
    applyVisualPreferences(accent, fontScale);
  }, [accent, fontScale]);

  const isCompact = sidebarMode === "compact";
  const isExpanded = sidebarMode === "expanded";

  const userName = session?.user?.name ?? "Usuario";
  const userEmail = session?.user?.email ?? "";
  const userImage = session?.user?.image;
  const tenantSlug = session?.user?.tenantSlug;
  const storeUrl = tenantSlug ? `/${tenantSlug}` : "/";
  const avatarSeed = userEmail || userName;

  useEffect(() => {
    if (isPopoverOpen) {
      setShouldRender(true);
    }
  }, [isPopoverOpen]);

  useLayoutEffect(() => {
    if (!shouldRender || !popoverRef.current) return;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = prefersReducedMotion ? 0 : 0.22;
    const context = gsap.context(() => {
      if (isPopoverOpen) {
        gsap.fromTo(
          popoverRef.current,
          { autoAlpha: 0, y: 10, scale: 0.96 },
          { autoAlpha: 1, y: 0, scale: 1, duration, ease: "power3.out" }
        );
      } else {
        gsap.to(popoverRef.current, {
          autoAlpha: 0,
          y: 6,
          scale: 0.98,
          duration,
          ease: "power2.in",
          onComplete: () => setShouldRender(false),
        });
      }
    }, popoverRef);

    return () => context.revert();
  }, [isPopoverOpen, shouldRender]);

  useEffect(() => {
    if (!isPopoverOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target as Node)
      ) {
        setIsPopoverOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [isPopoverOpen]);

  useEffect(() => {
    if (!isPopoverOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsPopoverOpen(false);
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isPopoverOpen]);

  const handleSignOut = async () => {
    setIsPopoverOpen(false);
    await signOut({ callbackUrl: "/" });
  };

  return (
    <aside
      className={cn(
        "hidden lg:flex flex-col h-screen py-4 shrink-0 bg-background border-r border-primary/10 relative transition-all duration-300",
        isCompact && "w-20 px-2",
        isExpanded && "w-80 px-10",
        sidebarMode === "auto" && "lg:w-20 2xl:w-80 px-2 2xl:px-10"
      )}
    >
      <nav
        className={cn(
          "w-full h-full flex flex-col pt-4 pb-2",
          isCompact && "items-center",
          isExpanded && "items-stretch",
          sidebarMode === "auto" && "items-center 2xl:items-stretch"
        )}
        aria-label={ariaLabel}
      >
        <div
          className={cn(
            "flex items-center",
            isCompact && "mb-12 px-0 justify-center",
            isExpanded && "mb-20 px-4 justify-start",
            sidebarMode === "auto" && "mb-12 2xl:mb-20 px-0 2xl:px-4 justify-center 2xl:justify-start"
          )}
        >
          <Logo type="light" />
        </div>

        <div
          className={cn(
            "flex flex-col gap-1.5 w-full",
            isCompact && "items-center",
            isExpanded && "items-stretch",
            sidebarMode === "auto" && "items-center 2xl:items-stretch"
          )}
        >
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                aria-label={item.label}
                title={item.label}
                className={cn(
                  "group flex items-center rounded-full transition-colors duration-200 outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent",
                  isCompact && "justify-center w-12 h-12",
                  isExpanded && "justify-start gap-3.5 w-full px-5 py-2.5",
                  sidebarMode === "auto" &&
                    "justify-center 2xl:justify-start gap-0 2xl:gap-3.5 w-12 h-12 2xl:w-full 2xl:h-auto 2xl:px-5 2xl:py-2.5",
                  isActive
                    ? "bg-primary text-background shadow-sm"
                    : "text-foreground/75 hover:bg-primary/8 hover:text-foreground"
                )}
              >
                <item.icon
                  size={22}
                  weight="regular"
                  className="shrink-0"
                  aria-hidden="true"
                />
                <span
                  className={cn(
                    "text-base font-normal leading-relaxed sm:text-lg md:text-xl",
                    isCompact && "hidden",
                    isExpanded && "inline",
                    sidebarMode === "auto" && "hidden 2xl:inline"
                  )}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>

        <div
          className={cn(
            "mt-auto pt-4 relative w-full",
            isCompact && "flex justify-center",
            isExpanded && "block",
            sidebarMode === "auto" && "flex justify-center 2xl:block"
          )}
        >
          {shouldRender && (
            <div
              ref={popoverRef}
              id="user-account-menu"
              role="menu"
              aria-label="Menú de cuenta"
              className={cn(
                "absolute z-50 w-72 overflow-hidden rounded-3xl border border-primary/10 bg-[#f8f7f3] shadow-[0_20px_60px_rgba(9,9,11,0.14)]",
                isCompact && "bottom-0 left-full ml-3 origin-bottom-left",
                isExpanded && "bottom-full left-0 right-auto mb-3 origin-bottom",
                sidebarMode === "auto" &&
                  "bottom-0 left-full ml-3 2xl:bottom-full 2xl:left-0 2xl:right-auto 2xl:ml-0 2xl:mb-3 origin-bottom-left 2xl:origin-bottom"
              )}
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
                onClose={() => setIsPopoverOpen(false)}
                onSignOut={handleSignOut}
              />
            </div>
          )}

          <button
            ref={triggerRef}
            type="button"
            onClick={() => setIsPopoverOpen((v) => !v)}
            aria-expanded={isPopoverOpen}
            aria-haspopup="menu"
            aria-controls="user-account-menu"
            aria-label={userName}
            title={userName}
            className={cn(
              "group flex cursor-pointer items-center rounded-full transition-colors duration-200 text-left outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent hover:bg-primary/8",
              isCompact && "justify-center w-12 h-12 p-1",
              isExpanded && "justify-start gap-3 w-full p-2 pr-3.5",
              sidebarMode === "auto" &&
                "justify-center 2xl:justify-start gap-0 2xl:gap-3 w-12 h-12 2xl:w-full 2xl:h-auto p-1 2xl:p-2 2xl:pr-3.5",
              isPopoverOpen && "bg-primary/8"
            )}
          >
            <UserAvatar name={avatarSeed} src={userImage} size={38} shape="circle" interactive={false} />
            <div
              className={cn(
                "flex-1 overflow-hidden",
                isCompact && "hidden",
                isExpanded && "block",
                sidebarMode === "auto" && "hidden 2xl:block"
              )}
            >
              <p className="truncate text-md font-semibold leading-tight tracking-tight text-primary">
                {userName}
              </p>
              <p className="mt-0.5 truncate text-sm font-medium leading-tight text-foreground/55">
                {userSubtitle}
              </p>
            </div>
            <DotsThreeIcon
              size={22}
              weight="bold"
              className={cn(
                "shrink-0 text-foreground/55 transition-colors group-hover:text-primary",
                isCompact && "hidden",
                isExpanded && "block",
                sidebarMode === "auto" && "hidden 2xl:block",
                isPopoverOpen && "text-primary"
              )}
            />
          </button>
        </div>
      </nav>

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
    </aside>
  );
}
