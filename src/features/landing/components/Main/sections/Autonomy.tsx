"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";

import AutonomyFrame from "@/features/landing/components/Main/ui/AutonomyFrame";
import AutonomyCardsFrame from "@/features/landing/components/Main/ui/AutonomyCardsFrame";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function Autonomy() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const select = gsap.utils.selector(sectionRef);
      const copy = select(".autonomy-intro-copy");
      const visual = select(".autonomy-intro-visual");

      gsap.set(copy, { autoAlpha: 0, y: 24 });
      gsap.set(visual, { autoAlpha: 0, y: 28, scale: 0.98 });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          end: "bottom 18%",
          toggleActions: "play reverse play reverse",
        },
        defaults: { ease: "power2.out" },
      });

      timeline
        .to(copy, { autoAlpha: 1, y: 0, duration: 0.65 })
        .to(visual, { autoAlpha: 1, y: 0, scale: 1, duration: 0.8 }, "-=0.3");

      return () => timeline.kill();
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="autonomy"
      className="relative overflow-hidden bg-background"
      aria-labelledby="autonomy-heading"
      aria-describedby="autonomy-description"
    >
      <AutonomyFrame />
      <AutonomyCardsFrame />
    </section>
  );
}
