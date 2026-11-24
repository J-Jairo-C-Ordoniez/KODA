"use client";

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ListIcon, XIcon } from '@phosphor-icons/react';

import Logo from '@/shared/components/Logo';
import Button from '@/shared/components/Button';
import Nav from '@/features/landing/components/Header/ui/Menu';

gsap.registerPlugin(useGSAP);

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isMenuOpen]);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, []);

  useGSAP(() => {
    const tl = gsap.timeline({
      defaults: { ease: 'power2.out' },
    });

    tl
      .from('.logo', { autoAlpha: 0, y: -18, duration: 0.6 })
      .from('.menu-content', { autoAlpha: 0, y: -18, duration: 0.6 }, '-=0.35');
  }, { scope: containerRef });

  const navLinks = [
    { name: 'Inicio', href: '#hero' },
    { name: 'Problema', href: '#problem' },
    { name: 'Migración', href: '#migration' },
    { name: 'Funcionalidades', href: '#features' },
    { name: 'Planes', href: '#plans' }
  ];

  return (
    <header
      ref={containerRef}
      className="relative z-1001 flex w-full items-center justify-center px-4 sm:px-6 md:px-8 py-4 sm:py-5 md:py-6 bg-transparent"
    >
      <div className="relative z-1002 flex w-full max-w-7xl items-center justify-between gap-3 sm:gap-4 lg:w-auto lg:justify-center lg:gap-6">
        <div className="logo flex shrink-0 items-center">
          <Logo type="light" />
        </div>

        <div className="menu-content flex h-14 md:h-15 items-center rounded-full gap-1.5 sm:gap-2 bg-primary p-1.5 shadow-md shrink-0">
          <Button
            variant="ghost"
            shape="pill"
            size="xl"
            leftIcon={
              isMenuOpen ? (
                <XIcon size={24} weight="bold" className="shrink-0" />
              ) : (
                <ListIcon size={24} weight="bold" className="shrink-0" />
              )
            }
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
            className="menu-button h-full py-0 text-background hover:bg-background/10 gap-2.5 sm:gap-3 flex items-center justify-center leading-none"
          >
            Menú
          </Button>

          <Button
            href="/auth/register"
            variant="light"
            shape="pill"
            size="xl"
            className="menu-button h-full py-0 flex items-center justify-center leading-none"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            Comenzar
          </Button>
        </div>
      </div>

      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menú móvil"
        className={`fixed inset-0 z-900 ${isMenuOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}
      >
        <Nav
          navLinks={navLinks}
          setIsMenuOpen={setIsMenuOpen}
          isOpen={isMenuOpen}
        />
      </div>
    </header>
  );
}
