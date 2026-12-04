"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { SignOutIcon, StorefrontIcon } from "@phosphor-icons/react";
import { cn } from "@/shared/utils/cn";
import UserAvatar from "@/shared/components/UserAvatar";
import { businessNavItems } from "@/features/dashboard/business/components/sidebar/navItems";

export default function TopNav() {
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
      const timer = setTimeout(() => setShouldRender(false), 200);
      return () => clearTimeout(timer);
    }
  }, [isPopoverOpen]);

  useEffect(() => {
    if (!isPopoverOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(event.target as Node)
      ) {
        setIsPopoverOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isPopoverOpen]);

  useEffect(() => {
    if (!isPopoverOpen) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsPopoverOpen(false);
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isPopoverOpen]);

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLAnchorElement>, index: number) => {
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight") nextIndex = (index + 1) % businessNavItems.length;
    if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + businessNavItems.length) % businessNavItems.length;
    }
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = businessNavItems.length - 1;

    if (nextIndex === null) return;

    event.preventDefault();
    requestAnimationFrame(() => {
      document.getElementById(`business-nav-${businessNavItems[nextIndex].id}`)?.focus();
    });
  };

  const handleSignOut = async () => {
    setIsPopoverOpen(false);
    await signOut({ callbackUrl: "/" });
  };

  return (
    <header
      aria-label="Barra superior del panel"
      className="hidden lg:block sticky top-0 z-[120] h-20 shrink-0 bg-background/92 px-6 backdrop-blur-xl xl:px-10"
    >
      <div className="mx-auto grid h-full w-full grid-cols-[1fr_auto_1fr] items-center gap-4">
        {/* Brand (text only, aligned with landing header) */}
        <div className="flex items-center justify-self-start">
          <Link
            href="/dashboard/business"
            aria-label="Inicio del panel de Koda"
            className="rounded-full px-1 py-1 text-xl font-semibold leading-[0.92] tracking-tight text-primary transition-opacity hover:opacity-70 outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent md:text-2xl"
          >
            Koda
          </Link>
        </div>

        {/* Center Navigation: borderless track matching landing Problem section scale */}
        <nav
          aria-label="Navegación principal"
          className="inline-flex items-center justify-self-center gap-1 rounded-full bg-primary/7 p-1.5"
        >
          {businessNavItems.map((item, index) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                id={`business-nav-${item.id}`}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                aria-label={item.label}
                onKeyDown={(event) => handleMenuKeyDown(event, index)}
                className={cn(
                  "group relative inline-flex items-center justify-center rounded-full text-base font-normal leading-relaxed outline-offset-2 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-accent sm:text-lg md:text-xl",
                  isActive
                    ? "bg-primary px-5 py-2 text-background shadow-sm gap-2.5"
                    : "px-3.5 py-2 text-foreground/75 hover:bg-primary/8 hover:text-foreground"
                )}
              >
                <item.icon
                  size={24}
                  weight={isActive ? "fill" : "regular"}
                  className="shrink-0"
                  aria-hidden="true"
                />
                {isActive && (
                  <span className="tracking-tight whitespace-nowrap">{item.label}</span>
                )}

                {!isActive && (
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute top-full left-1/2 z-50 mt-2.5 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-full bg-primary px-3 py-1 text-xs font-medium text-background opacity-0 shadow-md transition-all duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
                  >
                    {item.label}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right User Profile Avatar Only */}
        <div className="relative flex items-center justify-self-end">
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setIsPopoverOpen((open) => !open)}
            aria-expanded={isPopoverOpen}
            aria-haspopup="menu"
            aria-label="Menú de usuario"
            className={cn(
              "inline-flex items-center justify-center rounded-full transition-transform duration-150 outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent cursor-pointer",
              isPopoverOpen
                ? "ring-2 ring-primary/20 scale-105"
                : "hover:scale-105 active:scale-95"
            )}
          >
            <UserAvatar
              name={avatarSeed}
              src={userImage}
              size={44}
              shape="circle"
            />
          </button>

          {shouldRender && (
            <div
              ref={popoverRef}
              role="menu"
              className={cn(
                "absolute top-full right-0 mt-2.5 w-68 rounded-3xl border border-primary/10 bg-background/95 backdrop-blur-xl shadow-[0_18px_50px_rgba(9,9,11,0.10)] overflow-hidden",
                "transition-all duration-200 origin-top-right",
                isVisible
                  ? "opacity-100 scale-100 translate-y-0"
                  : "opacity-0 scale-95 -translate-y-2"
              )}
            >
              <div className="border-b border-primary/10 px-4 py-3.5 flex items-center gap-3 bg-primary/[0.02]">
                <UserAvatar
                  name={avatarSeed}
                  src={userImage}
                  size={40}
                  shape="circle"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-primary truncate leading-tight">
                    {userName}
                  </p>
                  <p className="text-xs text-primary/55 truncate leading-tight mt-0.5">
                    {userEmail}
                  </p>
                </div>
              </div>

              <div className="p-1.5 flex flex-col gap-0.5">
                <Link
                  href={storeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsPopoverOpen(false)}
                  role="menuitem"
                  className="flex items-center gap-3 w-full rounded-full px-4 py-2.5 text-sm font-medium text-foreground/80 hover:bg-primary/8 hover:text-foreground transition-colors duration-150 outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <StorefrontIcon size={18} weight="regular" className="shrink-0" aria-hidden="true" />
                  <span>Ver catálogo</span>
                </Link>

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleSignOut}
                  className="flex items-center gap-3 w-full rounded-full px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors duration-150 outline-offset-2 focus-visible:outline-2 focus-visible:outline-red-400 text-left cursor-pointer"
                >
                  <SignOutIcon size={18} weight="regular" className="shrink-0" aria-hidden="true" />
                  <span>Cerrar sesión</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
