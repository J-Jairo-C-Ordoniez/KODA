"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { cn } from "@/shared/utils/cn";

export type MenuItem = {
  id: string;
  label: string;
  icon: React.ElementType;
  count?: number | string;
  isAlert?: boolean;
  isActive?: boolean;
  onClick?: () => void;
};

export type MenuSection = {
  id: string;
  title?: string;
  items: MenuItem[];
  action?: {
    label: string;
    onClick: () => void;
  };
};

interface SecondaryMenuProps {
  mainTitle: string;
  sections: MenuSection[];
}

export default function SecondaryMenu({ mainTitle, sections }: SecondaryMenuProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".gsap-menu-item", {
        x: -8,
        opacity: 0,
        stagger: 0.04,
        duration: 0.35,
        ease: "power2.out",
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <aside
      ref={containerRef}
      className="flex h-full w-full flex-col overflow-y-auto bg-background px-4 py-6 sm:px-5"
    >
      <h2 className="mb-6 flex min-h-11 items-center px-3 text-xl font-semibold leading-[1.08] tracking-[-0.03em] text-primary sm:text-2xl">
        {mainTitle}
      </h2>

      <nav className="flex w-full flex-col gap-6" aria-label={`Navegación de ${mainTitle}`}>
        {sections.map((section) => (
          <div key={section.id} className="flex flex-col gap-2">
            {section.title && (
              <h3 className="px-3 text-xs font-medium uppercase tracking-wider text-foreground/45 sm:text-sm">
                {section.title}
              </h3>
            )}

            <ul className="flex flex-col gap-1.5">
              {section.items.map((item) => {
                const isActive = Boolean(item.isActive);
                const hasNumericAlert =
                  item.isAlert &&
                  typeof item.count === "number" &&
                  item.count > 0;

                return (
                  <li key={item.id} className="gsap-menu-item">
                    <button
                      type="button"
                      aria-pressed={isActive}
                      onClick={item.onClick}
                      className={cn(
                        "group flex w-full cursor-pointer items-center justify-between gap-3 rounded-full px-4 py-2.5 text-left text-base font-normal leading-relaxed outline-offset-2 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-accent sm:px-5 sm:text-lg md:text-xl",
                        isActive
                          ? "bg-primary text-background shadow-sm"
                          : "text-foreground/75 hover:bg-primary/8 hover:text-foreground"
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <item.icon
                          size={22}
                          weight="regular"
                          className="shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.label}</span>
                      </span>

                      {item.count !== undefined && (
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-2.5 py-0.5 text-sm font-medium tabular-nums",
                            isActive
                              ? "bg-background/20 text-background"
                              : hasNumericAlert
                                ? "bg-amber-500/12 text-amber-700"
                                : "text-foreground/60"
                          )}
                        >
                          {item.count}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}
