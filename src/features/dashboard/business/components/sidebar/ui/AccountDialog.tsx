"use client";

import {
  type ElementType,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { SidebarIcon, XIcon } from "@phosphor-icons/react";
import { gsap } from "gsap";
import { cn } from "@/shared/utils/cn";

export type AccountDialogGroup = {
  title: string;
  items: Array<{ id: string; label: string; icon: ElementType }>;
};

interface AccountDialogProps {
  activeTab: string;
  children: ReactNode;
  groups: AccountDialogGroup[];
  isOpen: boolean;
  onClose: () => void;
  onTabChange: (tab: string) => void;
  title: string;
}

const FOCUSABLE_SELECTOR = [
  "button:not([disabled])",
  "[href]",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

/** A shared, accessible shell for all account settings panels. */
export default function AccountDialog({
  activeTab,
  children,
  groups,
  isOpen,
  onClose,
  onTabChange,
  title,
}: AccountDialogProps) {
  const [isPresent, setIsPresent] = useState(isOpen);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const dialogId = useId().replace(/:/g, "");
  const lastActiveElementRef = useRef<HTMLElement | null>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const hasLockedScrollRef = useRef(false);
  const previousBodyOverflowRef = useRef("");

  useEffect(() => {
    if (isOpen) setIsPresent(true);
    if (!isOpen) setIsMobileNavOpen(false);
  }, [isOpen]);

  useLayoutEffect(() => {
    if (!isPresent) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = prefersReducedMotion ? 0 : 0.28;
    const context = gsap.context(() => {
      if (isOpen) {
        lastActiveElementRef.current = document.activeElement as HTMLElement | null;
        if (!hasLockedScrollRef.current) {
          previousBodyOverflowRef.current = document.body.style.overflow;
          document.body.style.overflow = "hidden";
          hasLockedScrollRef.current = true;
        }
        gsap.set(backdropRef.current, { autoAlpha: 0 });
        gsap.set(panelRef.current, { autoAlpha: 0, y: 18, scale: 0.985 });
        gsap
          .timeline()
          .to(backdropRef.current, { autoAlpha: 1, duration: duration * 0.7, ease: "power1.out" })
          .to(
            panelRef.current,
            { autoAlpha: 1, y: 0, scale: 1, duration, ease: "power3.out" },
            prefersReducedMotion ? 0 : "<-0.08"
          );
        window.setTimeout(() => closeButtonRef.current?.focus(), 0);
      } else {
        gsap
          .timeline({
            onComplete: () => {
              setIsPresent(false);
              if (hasLockedScrollRef.current) {
                document.body.style.overflow = previousBodyOverflowRef.current;
                hasLockedScrollRef.current = false;
              }
              lastActiveElementRef.current?.focus();
            },
          })
          .to(panelRef.current, { autoAlpha: 0, y: 10, scale: 0.99, duration, ease: "power2.in" })
          .to(backdropRef.current, { autoAlpha: 0, duration: duration * 0.75, ease: "power1.in" }, "<");
      }
    });

    return () => {
      context.revert();
    };
  }, [isOpen, isPresent]);

  useEffect(() => {
    return () => {
      if (hasLockedScrollRef.current) {
        document.body.style.overflow = previousBodyOverflowRef.current;
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (isMobileNavOpen) {
          setIsMobileNavOpen(false);
        } else {
          onClose();
        }
        return;
      }

      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isMobileNavOpen, isOpen, onClose]);

  if (!isPresent) return null;

  return (
    <div className="fixed inset-0 z-150 flex items-center justify-center lg:p-6 xl:p-8">
      <div
        ref={backdropRef}
        className="absolute inset-0 bg-[#1e1b17]/30 backdrop-blur-sm"
        aria-hidden="true"
        onClick={onClose}
      />

      <section
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[#f8f7f3] text-primary shadow-2xl lg:h-[min(50rem,calc(100dvh-3rem))] lg:w-full lg:max-w-[min(78rem,calc(100vw-3rem))] lg:rounded-[2rem] lg:border lg:border-primary/10 xl:h-[min(54rem,calc(100dvh-4rem))] xl:max-w-[min(82rem,calc(100vw-4rem))]"
      >
        <header className="absolute inset-x-0 top-0 z-50 flex items-center justify-between px-5 py-4 sm:px-7 lg:justify-end lg:gap-2">
          <button
            type="button"
            onClick={() => setIsMobileNavOpen((current) => !current)}
            aria-expanded={isMobileNavOpen}
            aria-controls={`${dialogId}-mobile-navigation`}
            aria-label={isMobileNavOpen ? "Cerrar menú de secciones" : "Abrir menú de secciones"}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-primary/75 transition-colors hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent lg:hidden"
          >
            <SidebarIcon size={20} weight="regular" aria-hidden="true" />
          </button>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={`Cerrar ${title.toLowerCase()}`}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-primary/75 transition-colors hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <XIcon size={20} weight="regular" aria-hidden="true" />
          </button>
        </header>

        <div className="relative flex min-h-0 flex-1 lg:flex-row">
          {isMobileNavOpen && (
            <button
              type="button"
              aria-label="Cerrar menú de secciones"
              className="absolute inset-0 z-10 cursor-default bg-black/10 backdrop-blur-[1px] lg:hidden"
              onClick={() => setIsMobileNavOpen(false)}
            />
          )}

          <aside
            id={`${dialogId}-mobile-navigation`}
            className={cn(
              "absolute inset-y-0 left-0 z-40 flex w-72 shrink-0 flex-col border-r border-primary/10 bg-[#f8f7f3] px-5 pb-6 pt-20 shadow-[16px_0_32px_rgba(9,9,11,0.08)] transition-transform duration-300 ease-out lg:static lg:z-auto lg:w-72 lg:translate-x-0 lg:px-5 lg:py-9 lg:shadow-none",
              isMobileNavOpen ? "translate-x-0" : "-translate-x-full"
            )}
          >
            <header className="mb-8 lg:mb-10">
              <div>
                <h2 className="text-xl font-semibold leading-tight tracking-[-0.03em] text-primary sm:text-2xl">
                  {title}
                </h2>
              </div>
            </header>
            <nav aria-label={`Secciones de ${title}`}>
              <div className="flex flex-col gap-7">
                {groups.map((group) => (
                  <section key={group.title}>
                    <h3 className="mb-2 px-3 text-sm font-semibold leading-tight text-foreground/70">
                      {group.title}
                    </h3>
                    <div role="tablist" aria-orientation="vertical" className="flex flex-col gap-1">
                      {group.items.map((item) => {
                        const isActive = activeTab === item.id;
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            id={`${dialogId}-tab-${item.id}`}
                            type="button"
                            role="tab"
                            aria-controls={`${dialogId}-panel`}
                            aria-selected={isActive}
                            tabIndex={isActive ? 0 : -1}
                            onClick={() => {
                              onTabChange(item.id);
                              setIsMobileNavOpen(false);
                            }}
                            className={cn(
                              "inline-flex cursor-pointer items-center gap-3 rounded-full px-3.5 py-2.5 text-left text-[15px] font-medium outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-accent",
                              isActive
                                ? "bg-primary text-background shadow-sm"
                                : "text-foreground/70 hover:bg-primary/8 hover:text-primary"
                            )}
                          >
                            <Icon size={20} weight={isActive ? "fill" : "regular"} aria-hidden="true" />
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                ))}
              </div>
            </nav>
          </aside>

          <main
            id={`${dialogId}-panel`}
            role="tabpanel"
            aria-labelledby={`${dialogId}-tab-${activeTab}`}
            tabIndex={0}
            className="custom-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pb-7 pt-20 outline-none sm:px-8 sm:pb-9 sm:pt-20 lg:px-12 lg:py-9"
          >
            <div className="mx-auto w-full max-w-4xl">{children}</div>
          </main>
        </div>
      </section>
    </div>
  );
}
