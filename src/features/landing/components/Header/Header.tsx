"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ListIcon, UserCircleIcon, XIcon } from "@phosphor-icons/react";

import Nav from "@/features/landing/components/Header/ui/Menu";
import { useLandingPlansContext } from "@/features/landing/context/LandingPlansContext";
import { lockBodyScroll } from "@/shared/utils/bodyScrollLock";

const navLinks = [
  { name: "Problema", href: "#problem" },
  { name: "Acompañamiento", href: "#onboarding" },
  { name: "Así funciona", href: "#sale-flow" },
  { name: "Planes", href: "#plans" },
];

export default function Header() {
  const triggerRef = useRef<HTMLDivElement>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const { showPlansLink } = useLandingPlansContext();
  const visibleNavLinks = showPlansLink
    ? navLinks
    : navLinks.filter((link) => link.href !== "#plans");

  useEffect(() => {
    const updateVisibility = () => {
      const trigger = triggerRef.current;
      if (!trigger) return;

      const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
      const threshold = isDesktop ? 0 : window.innerHeight - 84;
      const shouldShow = trigger.getBoundingClientRect().top <= threshold;

      setIsVisible(shouldShow);
      if (!shouldShow || isDesktop) setIsMenuOpen(false);
    };

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    window.addEventListener("resize", updateVisibility);

    return () => {
      window.removeEventListener("scroll", updateVisibility);
      window.removeEventListener("resize", updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;
    return lockBodyScroll();
  }, [isMenuOpen]);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  return (
    <>
      <div ref={triggerRef} aria-hidden="true" className="h-px w-full" />

      <header
        aria-label="Navegación de Koda"
        aria-hidden={!isVisible}
        inert={!isVisible}
        className={`fixed inset-x-0 top-0 z-2000 h-13 border-b border-primary/10 bg-background/92 px-4 backdrop-blur-xl transition-[transform,opacity] duration-500 ease-out sm:px-6 lg:bottom-auto max-lg:top-auto max-lg:bottom-0 max-lg:h-[calc(52px+env(safe-area-inset-bottom))] max-lg:border-t max-lg:border-b-0 max-lg:pb-[env(safe-area-inset-bottom)] ${
          isVisible
            ? "translate-y-0 opacity-100"
            : "pointer-events-none opacity-0 lg:-translate-y-full max-lg:translate-y-full"
        }`}
      >
        <div className="mx-auto grid h-full w-full max-w-6xl grid-cols-[1fr_auto] items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
          <div className="flex items-center justify-self-start">
            <Link
              href="/"
              aria-label="Ir al inicio de Koda"
              className="text-lg font-medium leading-[0.92] tracking-tight text-primary transition-opacity hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Koda
            </Link>
          </div>

          <nav className="hidden items-center justify-center gap-1 lg:flex" aria-label="Navegación principal">
            {visibleNavLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full px-3 py-2 text-sm font-medium leading-[0.92] tracking-tight text-primary/70 transition-colors hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="flex items-center justify-self-end gap-1.5">
            <Link
              href="/auth/login"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-primary/75 transition-colors hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              aria-label="Iniciar sesión"
              title="Iniciar sesión"
            >
              <UserCircleIcon size={20} weight="regular" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
              aria-haspopup="dialog"
              aria-label={isMenuOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-primary/75 transition-colors hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent lg:hidden"
            >
              {isMenuOpen ? <XIcon size={22} weight="regular" aria-hidden="true" /> : <ListIcon size={22} weight="regular" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-hidden={!isMenuOpen}
        inert={!isMenuOpen}
        aria-label="Menú de navegación"
        className={`fixed inset-0 z-1500 lg:hidden ${isMenuOpen ? "pointer-events-auto" : "pointer-events-none"}`}
      >
        <Nav navLinks={visibleNavLinks} setIsMenuOpen={setIsMenuOpen} isOpen={isMenuOpen} />
      </div>
    </>
  );
}
