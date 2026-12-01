"use client";

import { useRef } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";
import { EnvelopeSimpleIcon, LifebuoyIcon } from "@phosphor-icons/react";

import HelpTopicsFrame from "@/features/help/components/Main/ui/HelpTopicsFrame";
import {
  buildSupportMailto,
  SUPPORT_EMAIL,
  supportFeatureCards,
} from "@/features/help/components/Main/data/helpContent";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function Main() {
  const heroRef = useRef<HTMLElement>(null);
  const onboardingRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const select = gsap.utils.selector(heroRef);
      const badge = select(".help-hero-badge");
      const title = select(".help-hero-title");
      const description = select(".help-hero-description");
      const action = select(".help-hero-action");

      gsap.set([badge, title], { autoAlpha: 0, y: 28, scale: 0.99 });
      gsap.set(description, { autoAlpha: 0, y: 14 });
      gsap.set(action, { autoAlpha: 0, y: 10 });

      const timeline = gsap.timeline({ defaults: { ease: "power2.out" } });

      timeline
        .to(badge, { autoAlpha: 1, y: 0, scale: 1, duration: 0.65 })
        .to(title, { autoAlpha: 1, y: 0, scale: 1, duration: 0.85 }, "-=0.45")
        .to(description, { autoAlpha: 1, y: 0, duration: 0.65 }, "-=0.48")
        .to(action, { autoAlpha: 1, y: 0, duration: 0.55 }, "-=0.4");

      return () => timeline.kill();
    },
    { scope: heroRef }
  );

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const select = gsap.utils.selector(onboardingRef);
      const title = select(".help-onboarding-title");
      const description = select(".help-onboarding-description");
      const cards = select(".help-onboarding-card");

      gsap.set(title, { autoAlpha: 0, y: 28, scale: 0.99 });
      gsap.set(description, { autoAlpha: 0, y: 16 });
      gsap.set(cards, { autoAlpha: 0, y: 30, scale: 0.98 });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: onboardingRef.current,
          start: "top 75%",
          end: "bottom 18%",
          toggleActions: "play reverse play reverse",
        },
        defaults: { ease: "power2.out" },
      });

      timeline
        .to(title, { autoAlpha: 1, y: 0, scale: 1, duration: 0.75 })
        .to(description, { autoAlpha: 1, y: 0, duration: 0.6 }, "-=0.45")
        .to(cards, { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, stagger: 0.12 }, "-=0.3");

      return () => timeline.kill();
    },
    { scope: onboardingRef }
  );

  return (
    <main className="overflow-x-hidden bg-background text-primary">
      {/* ── 1. Primer viewport: Hero centrado con contacto directo ───────── */}
      <section
        ref={heroRef}
        aria-labelledby="support-heading"
        className="mx-auto flex min-h-svh w-full max-w-6xl flex-col items-center justify-center px-6 text-center sm:px-8 lg:px-20"
      >
        <div
          aria-hidden="true"
          className="help-hero-badge mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-background shadow-[0_18px_50px_rgba(9,9,11,0.08)]"
        >
          <LifebuoyIcon size={30} weight="regular" />
        </div>

        <h1
          id="support-heading"
          className="help-hero-title text-[clamp(3rem,7vw,6.2rem)] font-medium leading-[0.92] tracking-tight text-primary"
        >
          Soporte Koda
        </h1>

        <p className="help-hero-description mt-8 max-w-xl text-lg font-normal leading-relaxed text-primary/75 sm:mt-10 sm:text-xl md:text-2xl">
          ¿Necesitas ayuda con tu tienda? Empieza aquí o escríbenos directo.
        </p>

        <div className="help-hero-action mt-7 flex justify-center">
          <a
            href={buildSupportMailto("Soporte técnico KODA")}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-bold tracking-tight text-background shadow-sm transition-all duration-200 hover:bg-primary/90 active:scale-95 sm:text-base"
          >
            <EnvelopeSimpleIcon size={18} weight="regular" aria-hidden="true" />
            <span>{SUPPORT_EMAIL}</span>
          </a>
        </div>
      </section>

      {/* ── 2. Áreas de ayuda (clon de ProblemCardsFrame) ─────────────────── */}
      <HelpTopicsFrame />

      {/* ── 3. Acompañamiento y tarjetas visuales (estilo Onboarding) ─────── */}
      <section
        ref={onboardingRef}
        aria-labelledby="onboarding-support-heading"
        className="mx-auto flex min-h-svh w-full max-w-[84rem] flex-col justify-center px-4 py-16 sm:px-8 sm:py-24 lg:px-10"
      >
        <header className="max-w-3xl">
          <h2
            id="onboarding-support-heading"
            className="help-onboarding-title text-3xl font-bold leading-tight tracking-tight text-primary sm:text-4xl"
          >
            Acompañamiento real para tu tienda.
          </h2>
          <p className="help-onboarding-description mt-3 text-lg font-normal leading-relaxed text-primary/75 sm:mt-4 sm:text-xl md:text-2xl">
            No tienes que descifrar todo solo. Escríbenos por correo y te ayudamos a
            dejar tu operación andando con calma.
          </p>
        </header>

        <div className="mt-10 grid w-full grid-cols-1 gap-10 sm:mt-12 md:grid-cols-3 md:gap-6 lg:gap-8">
          {supportFeatureCards.map((card) => (
            <article key={card.id} className="help-onboarding-card flex h-full flex-col">
              <figure className="relative aspect-[4/4.6] w-full overflow-hidden rounded-3xl bg-primary/5 shadow-[0_18px_50px_rgba(9,9,11,0.08)] md:rounded-4xl">
                <Image
                  src={card.image.src}
                  alt={card.image.alt}
                  fill
                  sizes="(max-width: 767px) 100vw, 33vw"
                  className="object-cover object-center transition-transform duration-500 hover:scale-[1.03]"
                />
              </figure>

              <div className="mt-4 flex flex-1 flex-col sm:mt-5">
                <h3 className="text-2xl font-semibold leading-[1.08] tracking-[-0.035em] text-primary sm:text-3xl">
                  {card.title}
                </h3>
                <p className="mt-2 flex-1 text-pretty text-lg font-normal leading-relaxed text-primary/75 sm:text-xl md:text-2xl">
                  {card.description}
                </p>
                <a
                  href={card.href}
                  className="mt-3 inline-flex w-fit items-center gap-1 text-lg font-normal leading-relaxed text-blue-600 transition-colors hover:text-blue-800 hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 sm:mt-4 sm:text-xl md:text-2xl"
                >
                  {card.actionLabel}
                  <span aria-hidden="true">›</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}