"use client";

import { useEffect } from "react";
import { SidebarSimpleIcon } from "@phosphor-icons/react";
import { cn } from "@/shared/utils/cn";

export type MenuItem = {
  id: string;
  label: string;
  icon: React.ElementType;
  count?: number | string;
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

export function SecondaryMenuContent({
  mainTitle,
  sections,
  idPrefix = "summary-secondary-nav",
  showDesktopHeader = true,
}: {
  mainTitle: string;
  sections: MenuSection[];
  idPrefix?: string;
  showDesktopHeader?: boolean;
}) {
  const flatItems = sections.flatMap((section) => section.items);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, itemId: string) => {
    const currentIndex = flatItems.findIndex((i) => i.id === itemId);
    if (currentIndex === -1) return;

    let nextIndex: number | null = null;
    if (event.key === "ArrowDown") nextIndex = (currentIndex + 1) % flatItems.length;
    if (event.key === "ArrowUp") nextIndex = (currentIndex - 1 + flatItems.length) % flatItems.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = flatItems.length - 1;

    if (nextIndex === null) return;

    event.preventDefault();
    requestAnimationFrame(() => {
      document.getElementById(`${idPrefix}-${flatItems[nextIndex].id}`)?.focus();
    });
  };

  return (
    <div className="flex flex-col w-full h-full">
      {showDesktopHeader && (
        <h2 className="min-h-16 flex items-center text-xl tracking-tight leading-tight font-bold px-5 mb-4 text-primary">
          {mainTitle}
        </h2>
      )}

      <nav className="flex flex-col gap-6 w-full pt-2 pb-2" aria-label={`Menú de ${mainTitle}`}>
        {sections.map((section) => (
          <div key={section.id} className="flex flex-col gap-2">
            {section.title && (
              <h3 className="text-sm tracking-tight leading-tight font-medium text-primary/40 uppercase px-5 mb-1">
                {section.title}
              </h3>
            )}

            <ul className="flex flex-col gap-2">
              {section.items.map((item) => (
                <li key={item.id}>
                  <button
                    id={`${idPrefix}-${item.id}`}
                    type="button"
                    onClick={item.onClick}
                    onKeyDown={(e) => handleKeyDown(e, item.id)}
                    aria-current={item.isActive ? "page" : undefined}
                    className={cn(
                      "group flex items-center justify-between w-full rounded-full px-5 py-3.5 text-base font-normal leading-relaxed outline-offset-2 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-accent sm:text-lg md:text-xl cursor-pointer text-left",
                      item.isActive
                        ? "bg-primary text-background shadow-sm"
                        : "text-foreground/75 hover:bg-primary/8 hover:text-foreground"
                    )}
                  >
                    <div className="flex items-center gap-5 min-w-0">
                      <item.icon
                        size={28}
                        weight={item.isActive ? "fill" : "regular"}
                        className="shrink-0"
                        aria-hidden="true"
                      />
                      <span className="tracking-tight leading-tight truncate">{item.label}</span>
                    </div>

                    {item.count !== undefined && (
                      <span
                        className={cn(
                          "text-sm font-medium shrink-0 ml-3 tabular-nums",
                          item.isActive ? "text-background/80" : "text-primary/55"
                        )}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
}

export function MobileSummaryDrawer({
  isOpen,
  onClose,
  mainTitle,
  sections,
}: {
  isOpen: boolean;
  onClose: () => void;
  mainTitle: string;
  sections: MenuSection[];
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  return (
    <div className="md:hidden">
      <div
        onClick={onClose}
        aria-hidden={!isOpen}
        className={cn(
          "fixed inset-0 z-[9999] bg-black/10 backdrop-blur-[1px] transition-opacity duration-300",
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        )}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={mainTitle}
        aria-hidden={!isOpen}
        className={cn(
          "fixed inset-y-0 right-0 z-[10000] flex h-full w-full max-w-lg flex-col border-l border-primary/10 bg-background shadow-2xl transition-transform duration-300 ease-out",
          isOpen ? "translate-x-0" : "translate-x-full pointer-events-none"
        )}
      >
        <header className="flex items-center justify-between border-b border-primary/10 px-5 py-4">
          <div>
            <h2 className="text-lg font-medium tracking-tight text-primary">{mainTitle}</h2>
            <p className="mt-0.5 text-sm text-primary/60">
              Elige la vista que quieres revisar
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-transparent p-2 text-primary transition-all duration-200 hover:border-primary/10 hover:bg-primary/5 hover:shadow-sm active:scale-95"
            aria-label={`Cerrar menú de ${mainTitle}`}
          >
            <SidebarSimpleIcon size={24} weight="regular" />
          </button>
        </header>

        <div className="custom-scrollbar flex-1 overflow-y-auto px-4 py-6">
          <SecondaryMenuContent
            mainTitle={mainTitle}
            sections={sections}
            idPrefix="summary-mobile-nav"
            showDesktopHeader={false}
          />
        </div>
      </aside>
    </div>
  );
}

export default function SecondaryMenu({ mainTitle, sections }: SecondaryMenuProps) {
  return (
    <aside className="w-full h-full bg-background py-4 px-2 md:px-4 xl:px-10 flex flex-col overflow-y-auto">
      <SecondaryMenuContent
        mainTitle={mainTitle}
        sections={sections}
        idPrefix="summary-desktop-nav"
        showDesktopHeader
      />
    </aside>
  );
}
