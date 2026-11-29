"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";

import SaleFlowFrame from "@/features/landing/components/Main/ui/SaleFlowFrame";
import SaleFlowSteps from "@/features/landing/components/Main/ui/SaleFlowSteps";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function SaleFlow() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const select = gsap.utils.selector(sectionRef);
    const title = select(".sale-flow-title");
    const description = select(".sale-flow-description");

    gsap.set(title, { autoAlpha: 0, y: 28, scale: 0.99 });
    gsap.set(description, { autoAlpha: 0, y: 14 });

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 72%",
        once: true,
      },
      defaults: { ease: "power2.out" },
    });

    timeline
      .to(title, { autoAlpha: 1, y: 0, scale: 1, duration: 0.85 })
      .to(description, { autoAlpha: 1, y: 0, duration: 0.65 }, "-=0.48");

    return () => timeline.kill();
  }, { scope: sectionRef });

  return (
    <section
      ref={sectionRef}
      id="sale-flow"
      className="relative overflow-hidden bg-background"
      aria-labelledby="sale-flow-heading"
      aria-describedby="sale-flow-description"
    >
      <SaleFlowFrame />
      <SaleFlowSteps />
    </section>
  );
}
