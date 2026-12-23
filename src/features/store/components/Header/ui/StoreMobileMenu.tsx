'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

interface DepartmentLink {
  label: string;
  value: string;
  href: string;
}

interface Props {
  links: readonly DepartmentLink[];
  aboutHref: string;
  isAboutRoute: boolean;
  activeValue: string;
  isCatalogRoute: boolean;
  hasActiveCategory: boolean;
  isOpen: boolean;
  onClose: () => void;
}

export default function StoreMobileMenu({
  links,
  aboutHref,
  isAboutRoute,
  activeValue,
  isCatalogRoute,
  hasActiveCategory,
  isOpen,
  onClose,
}: Props) {
  const menuRef = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useGSAP(
    () => {
      if (!menuRef.current) return;
      gsap.set(menuRef.current, { autoAlpha: 0 });

      tl.current = gsap
        .timeline({ paused: true, defaults: { ease: 'power3.inOut' } })
        .to(menuRef.current, { autoAlpha: 1, duration: 0.4 })
        .fromTo(
          '.store-menu-link',
          { y: 20, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.4, stagger: 0.04 },
          '-=0.2'
        );
    },
    { scope: menuRef }
  );

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      if (menuRef.current) {
        gsap.set(menuRef.current, { autoAlpha: isOpen ? 1 : 0 });
        gsap.set(menuRef.current.querySelectorAll('.store-menu-link'), {
          autoAlpha: isOpen ? 1 : 0,
          y: 0,
        });
      }
      return;
    }

    if (isOpen) {
      tl.current?.play();
    } else {
      tl.current?.reverse();
    }
  }, [isOpen]);

  return (
    <div
      id="store-mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-hidden={!isOpen}
      inert={!isOpen}
      aria-label="Menú de departamentos"
      className={`fixed inset-0 top-[52px] z-40 lg:hidden ${
        isOpen ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      <div
        ref={menuRef}
        className="h-full w-full overflow-y-auto overscroll-contain bg-background/95 pt-16 backdrop-blur-xl sm:pt-24"
      >
        <nav
          className="mx-auto flex max-w-4xl flex-col px-6 pb-10 sm:px-10 sm:pb-12"
          aria-label="Departamentos del catálogo"
        >
          <ul className="flex w-full flex-col gap-2 py-4">
            {links.map((link) => {
              const isActive =
                isCatalogRoute && activeValue === link.value && !hasActiveCategory;

              return (
                <li key={link.label} className="store-menu-link invisible">
                  <Link
                    href={link.href}
                    onClick={onClose}
                    className={`group flex w-fit items-center rounded-full px-6 py-3.5 outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-accent ${
                      isActive
                        ? 'bg-primary/8 text-primary'
                        : 'text-primary/80 hover:bg-primary/10 hover:text-primary'
                    }`}
                  >
                    <span className="text-xl font-medium leading-tight tracking-tight sm:text-2xl">
                      {link.label}
                    </span>
                  </Link>
                </li>
              );
            })}
            <li className="store-menu-link invisible">
              <Link
                href={aboutHref}
                onClick={onClose}
                className={`group flex w-fit items-center rounded-full px-6 py-3.5 outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-accent ${
                  isAboutRoute
                    ? 'bg-primary/8 text-primary'
                    : 'text-primary/80 hover:bg-primary/10 hover:text-primary'
                }`}
              >
                <span className="text-xl font-medium leading-tight tracking-tight sm:text-2xl">
                  Nosotros
                </span>
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  );
}
