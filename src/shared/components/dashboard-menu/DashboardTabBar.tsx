"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/shared/utils/cn";
import type { DashboardNavItem } from "@/shared/components/dashboard-menu/types";

interface DashboardTabBarProps {
  navItems: DashboardNavItem[];
  scrollContainerId?: string;
}

export default function DashboardTabBar({
  navItems,
  scrollContainerId = "dashboard-scroll-container",
}: DashboardTabBarProps) {
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const scrollContainer = document.getElementById(scrollContainerId);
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
  }, [scrollContainerId]);

  return (
    <div
      className={cn(
        "fixed left-0 w-full z-40 lg:hidden bg-background border-t border-primary/10 pb-2 transition-all duration-300 ease-in-out",
        isVisible ? "bottom-0 translate-y-0" : "bottom-0 translate-y-full"
      )}
    >
      <nav className="flex items-center justify-around h-14 px-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.id}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              title={item.label}
              aria-label={item.label}
              className={cn(
                "relative flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-200 outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent",
                isActive
                  ? "bg-primary text-background shadow-sm"
                  : "text-foreground/70 hover:bg-primary/8 hover:text-foreground"
              )}
            >
              <item.icon size={22} weight="regular" aria-hidden="true" />
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
