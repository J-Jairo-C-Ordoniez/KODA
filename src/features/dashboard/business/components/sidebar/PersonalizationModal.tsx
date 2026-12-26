"use client";

import { useEffect, useState } from "react";
import {
  ImagesIcon,
  PaintBrushIcon,
  StorefrontIcon,
  XIcon,
} from "@phosphor-icons/react";
import { cn } from "@/shared/utils/cn";
import StoreIdentityTab from "@/features/dashboard/business/components/sidebar/personalization/StoreIdentityTab";
import StoreHeroTab from "@/features/dashboard/business/components/sidebar/personalization/StoreHeroTab";
import AppearanceTab from "@/features/dashboard/business/components/sidebar/personalization/AppearanceTab";

type TabId = "identity" | "hero" | "appearance";

interface PersonalizationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const NAV_GROUPS: Array<{
  title: string;
  items: Array<{ id: TabId; label: string; icon: React.ElementType }>;
}> = [
  {
    title: "Tienda",
    items: [
      { id: "identity", label: "Identidad", icon: StorefrontIcon },
      { id: "hero", label: "Portada", icon: ImagesIcon },
    ],
  },
  {
    title: "Sistema",
    items: [{ id: "appearance", label: "Preferencias visuales", icon: PaintBrushIcon }],
  },
];

export default function PersonalizationModal({
  isOpen,
  onClose,
}: PersonalizationModalProps) {
  const [activeTab, setActiveTab] = useState<TabId>("identity");

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-140 bg-black/20 backdrop-blur-[2px] transition-opacity"
        aria-hidden="true"
      />

      <div className="fixed inset-0 z-150 flex items-center justify-center p-4 sm:p-6 pointer-events-none">
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Personalización"
          className="pointer-events-auto relative flex flex-col md:flex-row w-full max-w-6xl h-[86vh] overflow-hidden rounded-3xl md:rounded-4xl border border-primary/10 bg-background/95 shadow-2xl backdrop-blur-sm animate-in fade-in zoom-in-95 duration-200"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar personalización"
            className="absolute top-4 right-4 z-10 rounded-xl border border-transparent p-2 text-primary/70 hover:text-primary hover:border-primary/10 hover:bg-primary/5 transition-all duration-200 active:scale-95 cursor-pointer"
          >
            <XIcon size={20} weight="regular" aria-hidden="true" />
          </button>

          {/* Left navigation */}
          <aside className="w-full md:w-64 shrink-0 border-b md:border-b-0 md:border-r border-primary/10 bg-primary/[0.015] p-4 md:p-5 flex flex-col gap-5 overflow-y-auto">
            <div className="px-2 pt-1 pr-10 md:pr-2">
              <h2 className="text-lg font-bold tracking-tight text-primary">
                Personalización
              </h2>
            </div>

            <nav className="flex md:flex-col gap-4 md:gap-6 overflow-x-auto md:overflow-x-visible pb-1 md:pb-0">
              {NAV_GROUPS.map((group) => (
                <div key={group.title} className="flex md:flex-col gap-1 shrink-0">
                  <p className="hidden md:block text-xs font-semibold uppercase tracking-wide text-primary/40 px-3 mb-1.5">
                    {group.title}
                  </p>
                  <div className="flex md:flex-col gap-1">
                    {group.items.map((item) => {
                      const active = activeTab === item.id;
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveTab(item.id)}
                          className={cn(
                            "flex items-center gap-3 rounded-full px-3.5 py-2.5 text-sm tracking-tight transition-colors cursor-pointer whitespace-nowrap",
                            active
                              ? "bg-primary/10 text-primary font-bold"
                              : "text-primary/70 hover:bg-primary/5 hover:text-primary font-medium"
                          )}
                        >
                          <Icon
                            size={20}
                            weight={active ? "fill" : "regular"}
                            className="shrink-0"
                            aria-hidden="true"
                          />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </aside>

          {/* Main content */}
          <main className="flex-1 min-w-0 overflow-y-auto p-6 sm:p-8 md:p-10">
            <div className="max-w-3xl">
              {activeTab === "identity" && <StoreIdentityTab />}
              {activeTab === "hero" && <StoreHeroTab />}
              {activeTab === "appearance" && <AppearanceTab />}
            </div>
          </main>
        </div>
      </div>
    </>
  );
}
