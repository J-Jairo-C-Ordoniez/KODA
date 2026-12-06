"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

interface AuthWrapperProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}

export default function AuthWrapper({ children, title, subtitle }: AuthWrapperProps) {
  const containerRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const select = gsap.utils.selector(containerRef);
      const heading = select(".auth-title");
      const description = select(".auth-subtitle");
      const form = select(".auth-form-container");

      gsap.set(heading, { autoAlpha: 0, y: 24 });
      gsap.set(description, { autoAlpha: 0, y: 16 });
      gsap.set(form, { autoAlpha: 0, y: 24 });

      const timeline = gsap.timeline({ defaults: { ease: "power2.out" } });

      timeline
        .to(heading, { autoAlpha: 1, y: 0, duration: 0.65 })
        .to(description, { autoAlpha: 1, y: 0, duration: 0.5 }, "-=0.35")
        .to(
          form,
          { autoAlpha: 1, y: 0, duration: 0.55, clearProps: "transform" },
          "-=0.3"
        );

      return () => timeline.kill();
    },
    { scope: containerRef }
  );

  return (
    <main
      ref={containerRef}
      className="mx-auto flex min-h-[calc(100svh-52px)] w-full max-w-7xl flex-col items-center justify-center px-6 py-16 sm:px-8 sm:py-20 lg:px-12"
    >
      <header className="text-center">
        <h1 className="auth-title max-w-5xl text-[clamp(3.2rem,8vw,6.5rem)] font-medium leading-[0.92] tracking-tight text-primary">
          {title}
        </h1>
        <p className="auth-subtitle mx-auto mt-5 max-w-xl text-lg font-normal leading-relaxed text-foreground/75 sm:mt-6 sm:text-xl md:text-2xl">
          {subtitle}
        </p>
      </header>

      <section
        className="auth-form-container mt-10 w-full max-w-lg sm:mt-12"
        aria-label={title}
      >
        {children}
      </section>
    </main>
  );
}
