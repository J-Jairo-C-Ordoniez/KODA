"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";

import ProblemFrame from "@/features/landing/components/Main/ui/ProblemFrame";
import ProblemCardsFrame from "@/features/landing/components/Main/ui/ProblemCardsFrame";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function Problem() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const select = gsap.utils.selector(sectionRef);
    const kicker = select(".problem-kicker");
    const title = select(".problem-title");
    const description = select(".problem-description");
    const visual = select(".problem-visual");

    gsap.set(kicker, { autoAlpha: 0, y: 12 });
    gsap.set(title, { autoAlpha: 0, y: 24 });
    gsap.set(description, { autoAlpha: 0, y: 16 });
    gsap.set(visual, { autoAlpha: 0, y: 28, scale: 0.99 });

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 72%",
        once: true,
      },
      defaults: { ease: "power2.out" },
    });

    timeline
      .to(kicker, { autoAlpha: 1, y: 0, duration: 0.45 })
      .to(title, { autoAlpha: 1, y: 0, duration: 0.65 }, "-=0.2")
      .to(description, { autoAlpha: 1, y: 0, duration: 0.5 }, "-=0.3")
      .to(visual, { autoAlpha: 1, y: 0, scale: 1, duration: 0.75 }, "-=0.25");

    return () => timeline.kill();
  }, { scope: sectionRef });

  return (
    <section
      ref={sectionRef}
      id="problem"
      className="relative bg-background"
      aria-labelledby="problem-heading"
    >
      <ProblemFrame />
      <ProblemCardsFrame />
    </section>
  );
}
