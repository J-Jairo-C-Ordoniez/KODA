"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/shared/utils/cn";
import { businessNavItems } from "@/features/dashboard/business/components/sidebar/navItems";

export default function BusinessBottomNav() {
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const scrollContainer = document.getElementById("dashboard-scroll-container");
    if (!scrollContainer) return;

    const handleScroll = () => {
      const currentScrollY = scrollContainer.scrollTop;

      if (currentScrollY < 50) {
        setIsVisible(true);
      } else if (Math.abs(currentScrollY - lastScrollY.current) > 5) {
        if (currentScrollY > lastScrollY.current) {
          setIsVisible(false);
        } else {
          setIsVisible(true);
        }
      }

      lastScrollY.current = currentScrollY;
    };

    scrollContainer.addEventListener("scroll", handleScroll, { passive: true });
    return () => scrollContainer.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const activeItem = businessNavItems.find((item) => item.href === pathname);
    if (!activeItem) return;

    const el = document.getElementById(`business-mobile-nav-${activeItem.id}`);
    el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [pathname]);

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLAnchorElement>, index: number) => {
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight") nextIndex = (index + 1) % businessNavItems.length;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + businessNavItems.length) % businessNavItems.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = businessNavItems.length - 1;

    if (nextIndex === null) return;

    event.preventDefault();
    requestAnimationFrame(() => {
      document.getElementById(`business-mobile-nav-${businessNavItems[nextIndex].id}`)?.focus();
    });
  };

  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 lg:hidden bg-background/92 backdrop-blur-xl px-3 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] transition-all duration-300 ease-in-out",
        isVisible ? "translate-y-0 opacity-100" : "translate-y-full opacity-0 pointer-events-none"
      )}
    >
      <nav className="flex justify-center" aria-label="Navegación principal móvil">
        <div className="inline-flex max-w-full items-center gap-1 rounded-full bg-primary/7 p-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {businessNavItems.map((item, index) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                id={`business-mobile-nav-${item.id}`}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                aria-label={item.label}
                title={item.label}
                onKeyDown={(event) => handleMenuKeyDown(event, index)}
                className={cn(
                  "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full py-2 text-base font-normal leading-relaxed outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-accent sm:text-lg",
                  isActive
                    ? "bg-primary px-4 text-background shadow-sm gap-2 sm:px-5"
                    : "px-3.5 text-foreground/75 hover:bg-primary/8 hover:text-foreground"
                )}
              >
                <item.icon
                  size={22}
                  weight={isActive ? "fill" : "regular"}
                  aria-hidden="true"
                  className="shrink-0"
                />
                {isActive && <span className="tracking-tight">{item.label}</span>}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
