"use client";

import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";

import { onboardingMigration } from "@/features/landing/components/Main/data/onboardingContent";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const migrationGradient: CSSProperties = {
  backgroundImage: "linear-gradient(90deg, #df764c 0%, #b780bd 35%, #6f85e3 68%, #4c83df 100%)",
  backgroundClip: "text",
  WebkitBackgroundClip: "text",
  color: "transparent",
  WebkitTextFillColor: "transparent",
};

export default function OnboardingMigrationFrame() {
  const frameRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const select = gsap.utils.selector(frameRef);
      const title = select(".onboarding-migration-title");
      const description = select(".onboarding-migration-description");
      const cards = select(".onboarding-migration-card");

      gsap.set(title, { autoAlpha: 0, y: 28, scale: 0.99 });
      gsap.set(description, { autoAlpha: 0, y: 16 });
      gsap.set(cards, { autoAlpha: 0, y: 30, scale: 0.98 });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: frameRef.current,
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
    { scope: frameRef }
  );

  return (
    <article
      ref={frameRef}
      className="mx-auto flex min-h-svh w-full max-w-[84rem] flex-col justify-center px-4 py-16 sm:px-8 sm:py-24 lg:px-10"
      aria-labelledby="onboarding-migration-heading"
    >
      <header className="max-w-3xl">
        <h3
          id="onboarding-migration-heading"
          className="onboarding-migration-title text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl"
        >
          {onboardingMigration.headingPrefix}
          <span style={migrationGradient}>{onboardingMigration.headingHighlight}</span>
        </h3>
        <p className="onboarding-migration-description mt-3 text-lg font-normal leading-relaxed text-foreground/75 sm:mt-4 sm:text-xl md:text-2xl">
          {onboardingMigration.description}
        </p>
      </header>

      <div className="mt-10 grid w-full grid-cols-1 gap-10 sm:mt-12 md:grid-cols-3 md:gap-6 lg:gap-8">
        {onboardingMigration.cards.map((card) => (
          <div key={card.id} className="onboarding-migration-card flex flex-col">
            <figure className="relative aspect-[4/4.6] w-full overflow-hidden rounded-3xl bg-primary/5 shadow-[0_18px_50px_rgba(9,9,11,0.08)] md:rounded-4xl">
              <Image
                src={card.image.src}
                alt={card.image.alt}
                fill
                sizes="(max-width: 767px) 100vw, 33vw"
                className="object-cover object-center transition-transform duration-500 hover:scale-[1.03]"
              />
            </figure>

            <div className="mt-4 sm:mt-5">
              <h4 className="text-2xl font-semibold leading-[1.08] tracking-[-0.035em] text-primary sm:text-3xl">
                {card.title}
              </h4>
              <p className="mt-2 text-pretty text-lg font-normal leading-relaxed text-foreground/75 sm:text-xl md:text-2xl">
                {card.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}
