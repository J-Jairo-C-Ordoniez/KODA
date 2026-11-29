"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import Link from "next/link";
import gsap from "gsap";

export default function Hero({ isReady }: { isReady: boolean }) {
  const containerRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    if (!isReady || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
    tl.fromTo(".hero-title", { autoAlpha: 0, y: 28, scale: 0.99 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.85 })
      .fromTo(".hero-description", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.65 }, "-=0.48")
      .fromTo(".hero-action", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.55 }, "-=0.4");

    return () => tl.kill();
  }, { scope: containerRef, dependencies: [isReady] });

  return (
    <section
      ref={containerRef}
      className="relative flex min-h-svh items-center justify-center overflow-hidden bg-background px-6 sm:px-8 lg:px-20"
      aria-labelledby="hero-heading"
      aria-describedby="hero-description"
    >
      <div className="flex w-full max-w-6xl flex-col items-center text-center">
        <h1
          id="hero-heading"
          className="hero-title text-[clamp(3.2rem,8vw,7.5rem)] font-medium leading-[0.92] tracking-tight text-primary"
        >
          Tu tienda, en control.
        </h1>

        <p
          id="hero-description"
          className="hero-description mt-20 max-w-xl text-base font-normal leading-relaxed text-foreground/75 sm:mt-28 sm:text-lg md:text-xl"
        >
          Gestión para tiendas de ropa. Ventas, inventario y fiados claros para que puedas decidir tranquilo.
        </p>

        <Link
          href="/auth/register"
          className="hero-action mt-2 inline-flex items-center gap-1 text-base font-normal leading-relaxed text-blue-600 transition-colors hover:text-blue-800 hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 sm:mt-3 sm:text-lg md:text-xl"
        >
          Quiero poner mi tienda en orden
          <span aria-hidden="true">›</span>
        </Link>
      </div>
    </section>
  );
}
