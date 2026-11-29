"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";

import OnboardingFrame from "@/features/landing/components/Main/ui/OnboardingFrame";
import OnboardingMethodFrame from "@/features/landing/components/Main/ui/OnboardingMethodFrame";
import OnboardingMigrationFrame from "@/features/landing/components/Main/ui/OnboardingMigrationFrame";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function Onboarding() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const select = gsap.utils.selector(sectionRef);
    const title = select(".onboarding-title");
    const description = select(".onboarding-description");

    gsap.set(title, { autoAlpha: 0, y: 28, scale: 0.99 });
    gsap.set(description, { autoAlpha: 0, y: 16 });

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 82%",
        end: "bottom 18%",
        toggleActions: "play reverse play reverse",
      },
      defaults: { ease: "power2.out" },
    });

    timeline
      .to(title, { autoAlpha: 1, y: 0, scale: 1, duration: 0.8 })
      .to(description, { autoAlpha: 1, y: 0, duration: 0.65 }, "-=0.45");

    return () => timeline.kill();
  }, { scope: sectionRef });

  return (
    <section
      ref={sectionRef}
      id="onboarding"
      className="relative overflow-hidden bg-background"
      aria-labelledby="onboarding-heading"
      aria-describedby="onboarding-description"
    >
      <OnboardingFrame />
      <OnboardingMethodFrame />
      <OnboardingMigrationFrame />
    </section>
  );
}
