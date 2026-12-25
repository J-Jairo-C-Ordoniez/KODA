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
} from "@phosphor-icons/react";
import { cn } from "@/shared/utils/cn";
import Logo from "@/shared/components/Logo";
import UserAvatar from "@/shared/components/UserAvatar";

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

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const userName = session?.user?.name ?? "Usuario";
  const userEmail = session?.user?.email ?? "";
  const userImage = session?.user?.image;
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
      className="hidden lg:flex flex-col lg:w-20 2xl:w-80 h-screen py-4 px-2 2xl:px-10 shrink-0 bg-background border-r border-primary/10 relative transition-all duration-300"
    >
      <nav
        className="w-full h-full flex flex-col pt-4 pb-2 items-center 2xl:items-stretch"
        aria-label="Navegación principal"
      >
        <div className="mb-12 2xl:mb-20 px-0 2xl:px-4 flex items-center justify-center 2xl:justify-start">
          <Logo type="light" />
        </div>

        <div className="flex flex-col gap-2 w-full items-center 2xl:items-stretch">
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
                  "group flex items-center justify-center 2xl:justify-start gap-0 2xl:gap-5 w-12 h-12 2xl:w-fit 2xl:h-auto rounded-full 2xl:px-5 2xl:py-3.5 transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-accent",
                  isActive
                    ? "text-primary bg-primary/5 2xl:bg-transparent"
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
                    "hidden 2xl:inline text-xl tracking-tight leading-tight",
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
        <div className="mt-auto pt-4 relative w-full flex justify-center 2xl:block">
          {shouldRender && (
            <div
              ref={popoverRef}
              className={cn(
                "absolute bottom-0 left-full ml-3 w-64 2xl:bottom-full 2xl:left-0 2xl:right-0 2xl:ml-0 2xl:mb-2 2xl:w-auto z-50 rounded-2xl border border-primary/10 bg-background shadow-lg overflow-hidden",
                "transition-all duration-200 origin-bottom-left 2xl:origin-bottom",
                isVisible
                  ? "opacity-100 scale-100 translate-y-0"
                  : "opacity-0 scale-95 translate-y-2"
              )}
            >
              <div className="p-1.5 flex flex-col gap-0.5">
                <Link
                  href={storeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsPopoverOpen(false)}
                  className="flex items-center gap-3 w-full rounded-xl px-4 py-3 text-base font-medium text-primary/80 hover:bg-primary/5 hover:text-primary transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <StorefrontIcon size={20} weight="regular" className="shrink-0 text-primary/60" />
                  <span>Ver tienda</span>
                </Link>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex items-center gap-3 w-full rounded-xl px-4 py-3 text-base font-medium text-red-600 hover:bg-red-50 transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-red-400 text-left cursor-pointer"
                >
                  <SignOutIcon size={20} weight="regular" className="shrink-0" />
                  <span>Cerrar sesión</span>
                </button>
              </div>

              <div className="border-t border-primary/10 px-4 py-3 flex items-center gap-2.5 bg-primary/[0.02]">
                <UserAvatar name={avatarSeed} src={userImage} size={28} shape="circle" interactive={false} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-primary truncate leading-tight">{userName}</p>
                  <p className="text-xs text-primary/50 truncate leading-tight">{userEmail}</p>
                </div>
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
            className="flex items-center justify-center 2xl:justify-start gap-0 2xl:gap-3 w-12 h-12 2xl:w-full 2xl:h-auto rounded-full p-1 2xl:p-3 hover:bg-primary/10 transition-colors text-left outline-none focus-visible:ring-2 focus-visible:ring-accent group cursor-pointer"
          >
            <UserAvatar name={avatarSeed} src={userImage} size={40} shape="circle" interactive={false} />
            <div className="hidden 2xl:block flex-1 overflow-hidden">
              <p className="text-base font-bold text-primary truncate leading-tight tracking-tight">
                {userName}
              </p>
              <p className="text-sm font-medium text-primary/60 truncate leading-tight tracking-tight">
                {userEmail}
              </p>
            </div>
            <DotsThreeIcon
              size={24}
              weight="bold"
              className={cn(
                "hidden 2xl:block text-primary shrink-0 transition-colors",
                isPopoverOpen && "text-primary/60"
              )}
            />
          </button>
        </div>
      </nav>
    </aside>
  );
}
