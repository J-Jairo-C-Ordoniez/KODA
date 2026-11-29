"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";

import ClarityFrame from "@/features/landing/components/Main/ui/ClarityFrame";
import ClarityScreens from "@/features/landing/components/Main/ui/ClarityScreens";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function Clarity() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const select = gsap.utils.selector(sectionRef);
    const lead = select(".clarity-lead");
    const visual = select(".clarity-visual");
    const screens = select<HTMLElement>(".clarity-screen");

    gsap.set(lead, { autoAlpha: 0, y: 30 });
    gsap.set(visual, { autoAlpha: 0, y: 32, scale: 0.98 });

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
      .to(lead, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08 })
      .to(visual, { autoAlpha: 1, y: 0, scale: 1, duration: 0.8 }, "-=0.3");

    const screenTimelines = screens.map((screen) => {
      const copy = screen.querySelector(".clarity-screen-copy");
      const visual = screen.querySelector(".clarity-screen-visual");

      gsap.set(copy, { autoAlpha: 0, x: -28 });
      gsap.set(visual, { autoAlpha: 0, x: 36, y: 20, scale: 0.98 });

      return gsap.timeline({
        scrollTrigger: {
          trigger: screen,
          start: "top 82%",
          end: "bottom 18%",
          toggleActions: "play reverse play reverse",
        },
        defaults: { ease: "power2.out" },
      })
        .to(copy, { autoAlpha: 1, x: 0, duration: 0.7 })
        .to(visual, { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: 0.85 }, "-=0.4");
    });

    return () => {
      timeline.kill();
      screenTimelines.forEach((screenTimeline) => screenTimeline.kill());
    };
  }, { scope: sectionRef });

  return (
    <section
      ref={sectionRef}
      id="clarity"
      className="relative overflow-hidden bg-background"
      aria-labelledby="clarity-heading"
    >
      <ClarityFrame />
      <ClarityScreens />
    </section>
  );
}
