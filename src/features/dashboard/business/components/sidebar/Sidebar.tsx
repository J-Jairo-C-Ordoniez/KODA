"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  HouseIcon,
  ShoppingBagIcon,
  ReceiptIcon,
  UsersIcon,
  UsersThreeIcon,
  DotsThreeIcon,
  SignOutIcon,
  StorefrontIcon,
  CaretRightIcon,
  SlidersHorizontalIcon,
  UserCircleIcon,
  CreditCardIcon,
  LifebuoyIcon,
} from "@phosphor-icons/react";
import { cn } from "@/shared/utils/cn";
import Logo from "@/shared/components/Logo";
import UserAvatar from "@/shared/components/UserAvatar";
import PersonalizationModal from "@/features/dashboard/business/components/sidebar/PersonalizationModal";
import ProfileModal from "@/features/dashboard/business/components/sidebar/ProfileModal";
import SubscriptionModal from "@/features/dashboard/business/components/sidebar/SubscriptionModal";
import {
  applyVisualPreferences,
  useUiPreferencesStore,
} from "@/store/useUiPreferencesStore";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

const navItems: NavItem[] = [
  { label: "Resumen", href: "/dashboard/business", icon: HouseIcon },
  { label: "Productos", href: "/dashboard/business/products", icon: ShoppingBagIcon },
  { label: "Ventas", href: "/dashboard/business/sales", icon: ReceiptIcon },
  { label: "Clientes", href: "/dashboard/business/customers", icon: UsersIcon },
  { label: "Equipo", href: "/dashboard/business/team", icon: UsersThreeIcon },
];

interface SidebarProps {
  planName?: string;
}

export default function Sidebar({ planName = "Sin plan" }: SidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [isPersonalizationOpen, setIsPersonalizationOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSubscriptionOpen, setIsSubscriptionOpen] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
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
  const userPlan = planName;
  const tenantSlug = session?.user?.tenantSlug;
  const storeUrl = tenantSlug ? `/${tenantSlug}` : "/";
  const avatarSeed = userEmail || userName;

  useEffect(() => {
    if (isPopoverOpen) {
      setShouldRender(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setIsVisible(true));
      });
    } else {
      setIsVisible(false);
      const t = setTimeout(() => setShouldRender(false), 200);
      return () => clearTimeout(t);
    }
  }, [isPopoverOpen]);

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
      role="navigation"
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
        aria-label="Navegación principal"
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
            "flex flex-col gap-2 w-full",
            isCompact && "items-center",
            isExpanded && "items-stretch",
            sidebarMode === "auto" && "items-center 2xl:items-stretch"
          )}
        >
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                aria-label={item.label}
                title={item.label}
                className={cn(
                  "group flex items-center rounded-full transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-accent",
                  isCompact && "justify-center w-12 h-12",
                  isExpanded && "justify-start gap-5 w-fit px-5 py-3.5",
                  sidebarMode === "auto" &&
                    "justify-center 2xl:justify-start gap-0 2xl:gap-5 w-12 h-12 2xl:w-fit 2xl:h-auto 2xl:px-5 2xl:py-3.5",
                  isActive
                    ? cn(
                        "text-primary",
                        isCompact && "bg-primary/5",
                        sidebarMode === "auto" && "bg-primary/5 2xl:bg-transparent"
                      )
                    : "text-primary/80 hover:bg-primary/10 hover:text-primary"
                )}
              >
                <item.icon
                  size={26}
                  weight={isActive ? "fill" : "regular"}
                  className="shrink-0"
                  aria-hidden="true"
                />
                <span
                  className={cn(
                    "text-xl tracking-tight leading-tight",
                    isCompact && "hidden",
                    isExpanded && "inline",
                    sidebarMode === "auto" && "hidden 2xl:inline",
                    isActive ? "font-bold" : "font-medium"
                  )}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>

        {/* Profile section */}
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
              role="menu"
              className={cn(
                "absolute w-72 z-50 rounded-3xl border border-primary/10 bg-background shadow-lg overflow-hidden transition-all duration-200",
                isCompact && "bottom-0 left-full ml-3 origin-bottom-left",
                isExpanded && "bottom-full left-0 right-auto mb-2 origin-bottom",
                sidebarMode === "auto" &&
                  "bottom-0 left-full ml-3 2xl:bottom-full 2xl:left-0 2xl:right-auto 2xl:ml-0 2xl:mb-2 origin-bottom-left 2xl:origin-bottom",
                isVisible
                  ? "opacity-100 scale-100 translate-y-0"
                  : "opacity-0 scale-95 translate-y-2"
              )}
            >
              {/* User & plan header */}
              <div className="flex items-center gap-3.5 w-full px-5 py-4 text-left">
                <UserAvatar name={avatarSeed} src={userImage} size={40} shape="circle" interactive={false} />
                <div className="flex-1 min-w-0">
                  <p className="text-base font-bold text-primary truncate leading-tight tracking-tight">{userName}</p>
                  <p className="text-sm font-medium text-primary/60 truncate leading-tight tracking-tight">{userPlan}</p>
                </div>
              </div>

              <div className="border-t border-primary/10 p-2 flex flex-col gap-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsPopoverOpen(false);
                    setIsPersonalizationOpen(true);
                  }}
                  className="group flex items-center gap-4 w-full rounded-full px-4 py-3 text-lg tracking-tight leading-tight font-medium text-primary/80 hover:bg-primary/10 hover:text-primary transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-accent text-left cursor-pointer"
                >
                  <SlidersHorizontalIcon size={24} weight="regular" className="shrink-0" aria-hidden="true" />
                  <span>Personalización</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsPopoverOpen(false);
                    setIsProfileOpen(true);
                  }}
                  className="group flex items-center gap-4 w-full rounded-full px-4 py-3 text-lg tracking-tight leading-tight font-medium text-primary/80 hover:bg-primary/10 hover:text-primary transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-accent text-left cursor-pointer"
                >
                  <UserCircleIcon size={24} weight="regular" className="shrink-0" aria-hidden="true" />
                  <span>Perfil</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsPopoverOpen(false);
                    setIsSubscriptionOpen(true);
                  }}
                  className="group flex items-center gap-4 w-full rounded-full px-4 py-3 text-lg tracking-tight leading-tight font-medium text-primary/80 hover:bg-primary/10 hover:text-primary transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-accent text-left cursor-pointer"
                >
                  <CreditCardIcon size={24} weight="regular" className="shrink-0" aria-hidden="true" />
                  <span>Suscripción</span>
                </button>

                <Link
                  href={storeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="menuitem"
                  onClick={() => setIsPopoverOpen(false)}
                  className="group flex items-center gap-4 w-full rounded-full px-4 py-3 text-lg tracking-tight leading-tight font-medium text-primary/80 hover:bg-primary/10 hover:text-primary transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <StorefrontIcon size={24} weight="regular" className="shrink-0" aria-hidden="true" />
                  <span>Tienda</span>
                </Link>
              </div>

              <div className="border-t border-primary/10 p-2 flex flex-col gap-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {}}
                  className="group flex items-center gap-4 w-full rounded-full px-4 py-3 text-lg tracking-tight leading-tight font-medium text-primary/80 hover:bg-primary/10 hover:text-primary transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-accent text-left cursor-pointer"
                >
                  <LifebuoyIcon size={24} weight="regular" className="shrink-0" aria-hidden="true" />
                  <span className="flex-1">Ayuda</span>
                  <CaretRightIcon size={18} weight="regular" className="shrink-0 text-primary/60" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleSignOut}
                  className="group flex items-center gap-4 w-full rounded-full px-4 py-3 text-lg tracking-tight leading-tight font-medium text-red-600 hover:bg-red-50 transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-red-400 text-left cursor-pointer"
                >
                  <SignOutIcon size={24} weight="regular" className="shrink-0" aria-hidden="true" />
                  <span>Cerrar sesión</span>
                </button>
              </div>
            </div>
          )}

          <button
            ref={triggerRef}
            type="button"
            onClick={() => setIsPopoverOpen((v) => !v)}
            aria-expanded={isPopoverOpen}
            aria-haspopup="menu"
            aria-label={userName}
            title={userName}
            className={cn(
              "flex items-center rounded-full hover:bg-primary/10 transition-colors text-left outline-none focus-visible:ring-2 focus-visible:ring-accent group cursor-pointer",
              isCompact && "justify-center w-12 h-12 p-1",
              isExpanded && "justify-start gap-3 w-full p-3",
              sidebarMode === "auto" &&
                "justify-center 2xl:justify-start gap-0 2xl:gap-3 w-12 h-12 2xl:w-full 2xl:h-auto p-1 2xl:p-3"
            )}
          >
            <UserAvatar name={avatarSeed} src={userImage} size={40} shape="circle" interactive={false} />
            <div
              className={cn(
                "flex-1 overflow-hidden",
                isCompact && "hidden",
                isExpanded && "block",
                sidebarMode === "auto" && "hidden 2xl:block"
              )}
            >
              <p className="text-base font-bold text-primary truncate leading-tight tracking-tight">
                {userName}
              </p>
              <p className="text-sm font-medium text-primary/60 truncate leading-tight tracking-tight">
                {userPlan}
              </p>
            </div>
            <DotsThreeIcon
              size={24}
              weight="bold"
              className={cn(
                "text-primary shrink-0 transition-colors",
                isCompact && "hidden",
                isExpanded && "block",
                sidebarMode === "auto" && "hidden 2xl:block",
                isPopoverOpen && "text-primary/60"
              )}
            />
          </button>
        </div>
      </nav>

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
    </aside>
  );
}
