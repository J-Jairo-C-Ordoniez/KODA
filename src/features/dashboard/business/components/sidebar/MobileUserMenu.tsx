"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { SignOutIcon, StorefrontIcon } from "@phosphor-icons/react";
import { cn } from "@/shared/utils/cn";
import UserAvatar from "@/shared/components/UserAvatar";

export default function MobileUserMenu() {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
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
          className={cn(
            "absolute top-full left-0 mt-2 w-64 rounded-2xl border border-primary/10 bg-background shadow-lg overflow-hidden",
            "transition-all duration-200 origin-top-left",
            isVisible
              ? "opacity-100 scale-100 translate-y-0"
              : "opacity-0 scale-95 -translate-y-2"
          )}
        >
          <div className="p-1.5 flex flex-col gap-0.5">
            <Link
              href={storeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsOpen(false)}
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
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label="Menú de usuario"
        className={cn(
          "flex items-center justify-center rounded-full shadow-sm transition-all duration-150 outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent cursor-pointer",
          isOpen ? "ring-2 ring-primary/20 scale-105" : "hover:scale-105 active:scale-95"
        )}
      >
        <UserAvatar
          name={avatarSeed}
          src={userImage}
          size={40}
          shape="circle"
          interactive={false}
        />
      </button>
    </div>
  );
}
