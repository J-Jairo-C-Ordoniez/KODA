"use client";

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { MapPinLineIcon } from '@phosphor-icons/react';
import gsap from 'gsap';

if (typeof window !== 'undefined') {
  gsap.registerEffect({
    name: "fadeDownPop",
    effect: (targets: any, config: any) => {
      return gsap.fromTo(targets,
        { opacity: 0, y: config.y, scale: config.scale },
        { opacity: 1, y: 0, scale: 1, duration: config.duration, ease: config.ease }
      );
    },
    defaults: { duration: 0.6, y: -30, scale: 0.94, ease: 'power2.out' },
    extendTimeline: true,
  });

  gsap.registerEffect({
    name: "fadeUp",
    effect: (targets: any, config: any) => {
      return gsap.fromTo(targets,
        { opacity: 0, y: config.y },
        { opacity: 1, y: 0, duration: config.duration, stagger: config.stagger, ease: config.ease }
      );
    },
    defaults: { duration: 0.8, y: 30, stagger: 0, ease: 'power3.out' },
    extendTimeline: true,
  });
}

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const tl = gsap.timeline({ delay: 0.6 });
    tl.fadeDownPop('.hero-badge')
      .fadeUp('.hero-fade-up', { stagger: 0.2 }, '-=0.3');
  }, { scope: containerRef });

  return (
    <section
      id="hero"
      ref={containerRef}
      className="relative flex min-h-svh items-center overflow-hidden"
      aria-labelledby="hero-heading"
    >
      <div className="container mx-auto flex w-full flex-col items-center justify-center gap-6 px-6 py-20 text-center sm:px-8 lg:px-20">
        <address
          className="hero-badge flex w-fit items-center gap-2 rounded-full border border-primary/10 bg-background px-4 py-2 text-xs font-bold tracking-[0.15em] uppercase text-foreground/70"
          aria-label="Desarrollado por La Unión, Nariño"
        >
          <MapPinLineIcon
            size={18}
            weight="bold"
            className="text-foreground/70"
            aria-label='Ubicación: La Unión, Nariño'
          />
          <span>HECHO EN LA UNIÓN, NARIÑO</span>
        </address>

        <hgroup className="space-y-1">
          <h1 id="hero-heading" className="hero-fade-up text-5xl font-bold leading-none tracking-tight text-foreground sm:text-6xl md:text-7xl lg:text-8xl">
            Tu negocio crece.
          </h1>
          <p
            className="block hero-fade-up text-5xl font-bold leading-none tracking-tight text-foreground/45 sm:text-6xl md:text-7xl lg:text-8xl"
            aria-label="El desorden no."
          >
            El desorden, no.
          </p>
        </hgroup>
      </div>
    </section>
  );
}
