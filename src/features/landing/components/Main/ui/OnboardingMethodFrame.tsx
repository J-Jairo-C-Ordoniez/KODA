"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";

import { onboardingMethod } from "@/features/landing/components/Main/data/onboardingContent";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function OnboardingMethodFrame() {
  const frameRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const select = gsap.utils.selector(frameRef);
      const phaseOne = select(".onboarding-method-phase-1");
      const phaseTwo = select(".onboarding-method-phase-2");
      const visual = select(".onboarding-method-visual");

      gsap.set(phaseOne, { autoAlpha: 0, y: 24 });
      gsap.set(phaseTwo, { autoAlpha: 0, y: 28 });
      gsap.set(visual, { autoAlpha: 0, y: 32, scale: 0.97 });

      const revealTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: frameRef.current,
          start: "top 78%",
          once: true,
        },
        defaults: { ease: "power2.out" },
      });

      revealTimeline
        .to(phaseOne, { autoAlpha: 1, y: 0, duration: 0.65 })
        .to(visual, { autoAlpha: 1, y: 0, scale: 1, duration: 0.8 }, "-=0.35");

      const scrubTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: frameRef.current,
          start: "top top",
          end: "+=115%",
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
        },
      });

      scrubTimeline
        .to(phaseOne, { autoAlpha: 0, y: -22, duration: 0.4, ease: "power2.in" })
        .to(phaseTwo, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power2.out" }, "-=0.1")
        .to(visual, { scale: 1.03, y: 8, duration: 0.6, ease: "power1.out" }, 0);

      return () => {
        revealTimeline.kill();
        scrubTimeline.kill();
      };
    },
    { scope: frameRef }
  );

  return (
    <article
      ref={frameRef}
      className="mx-auto flex min-h-svh w-full max-w-7xl flex-col items-center justify-center overflow-hidden px-6 py-16 sm:px-8 lg:px-12"
      aria-labelledby="onboarding-method-heading"
    >
      <div className="relative flex min-h-[11rem] w-full max-w-5xl items-center justify-center sm:min-h-[10rem]">
        <p
          id="onboarding-method-heading"
          className="onboarding-method-phase-1 mx-auto max-w-3xl text-center text-lg font-normal leading-relaxed text-foreground/75 sm:text-xl md:text-2xl"
        >
          {onboardingMethod.intro.prefix}
          <strong className="font-semibold text-[#4c83df]">
            {onboardingMethod.intro.highlight}
          </strong>
          {onboardingMethod.intro.suffix}
        </p>

        <p className="onboarding-method-phase-2 absolute inset-x-0 mx-auto max-w-2xl text-center text-xl font-medium leading-snug tracking-tight text-foreground sm:text-2xl md:text-3xl">
          {onboardingMethod.highlights.leadPrefix}
          <span className="text-[#4c83df]">
            {onboardingMethod.highlights.leadHighlight}
          </span>{" "}
          {onboardingMethod.highlights.leadSuffix}
        </p>
      </div>

      <figure className="onboarding-method-visual mt-8 w-full max-w-4xl sm:mt-10">
        <div className="mx-auto w-[92%] overflow-hidden rounded-t-2xl border-[8px] border-b-0 border-zinc-900 bg-zinc-900 shadow-[0_24px_64px_rgba(9,9,11,0.14)] sm:rounded-t-3xl sm:border-[12px] sm:border-b-0">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-t-lg bg-background">
            <Image
              src={onboardingMethod.image.src}
              alt={onboardingMethod.image.alt}
              fill
              sizes="(max-width: 1023px) 92vw, 820px"
              className="object-cover object-center"
            />
          </div>
        </div>
        <div className="mx-auto h-3 w-full rounded-b-xl bg-gradient-to-b from-zinc-300 to-zinc-400 shadow-md sm:h-4" />
      </figure>
    </article>
  );
}
