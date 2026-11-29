"use client";

import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

type HeroIntroSequenceProps = {
  onExitStart: () => void;
};

const frameClass = "intro-frame absolute inset-0 grid place-items-center px-6";
const hiddenFrame = { opacity: 0, visibility: "hidden" as const };

export default function HeroIntroSequence({ onExitStart }: HeroIntroSequenceProps) {
  const root = useRef<HTMLDivElement>(null);
  const hasSkippedForReducedMotion = useRef(false);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    if (complete) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [complete]);

  useGSAP(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      if (!hasSkippedForReducedMotion.current) {
        hasSkippedForReducedMotion.current = true;
        onExitStart();
        setComplete(true);
      }
      return;
    }

    const select = gsap.utils.selector(root);
    const frames = select<HTMLElement>(".intro-frame");
    const reveal = () => setComplete(true);

    gsap.set(frames, { autoAlpha: 0 });
    gsap.set(select(".intro-brand"), { autoAlpha: 1, scale: 1 });
    gsap.set(select(".intro-frame--brand"), { autoAlpha: 1 });
    gsap.set(select(".intro-promise"), { autoAlpha: 0, y: 18, scale: 0.98 });
    gsap.set(select(".intro-inventory-message"), { autoAlpha: 0, y: 18, scale: 0.98 });

    const timeline = gsap.timeline({ defaults: { ease: "power4.out" } });

    timeline
      .to(select(".intro-brand"), { duration: 0.75, autoAlpha: 0, scale: 0.94, ease: "power2.inOut" }, "+=1.45")
      .to(select(".intro-frame--brand"), { duration: 0.25, autoAlpha: 0 }, "<")
      .set(select(".intro-frame--promise"), { autoAlpha: 1 })
      .to(select(".intro-promise"), { duration: 0.7, autoAlpha: 1, y: 0, scale: 1, ease: "power2.out" })
      .to(select(".intro-promise"), { duration: 0.6, autoAlpha: 0, y: -10, scale: 0.98, ease: "power2.inOut" }, "+=1.35")
      .to(select(".intro-frame--promise"), { duration: 0.25, autoAlpha: 0 }, "<")
      .set(select(".intro-frame--inventory"), { autoAlpha: 1 })
      .to(select(".intro-inventory-message"), { duration: 0.8, autoAlpha: 1, y: 0, scale: 1, ease: "power2.out" })
      .to(root.current, {
        duration: 0.85,
        autoAlpha: 0,
        scale: 1.01,
        ease: "power2.inOut",
        onStart: onExitStart,
        onComplete: reveal,
      }, "+=1.8");

    return () => timeline.kill();
  }, { scope: root });

  if (complete) return null;

  return (
    <div
      ref={root}
      className="fixed inset-0 z-2000 overflow-hidden bg-background text-primary"
      aria-label="Presentación de Koda"
      role="presentation"
    >
      <div className={`${frameClass} intro-frame--brand`} style={{ opacity: 1, visibility: "visible" }}>
        <span className="intro-brand text-[clamp(3.25rem,6.8vw,5.75rem)] font-medium leading-none tracking-tight">
          Koda
        </span>
      </div>

      <div className={`${frameClass} intro-frame--promise`} style={hiddenFrame}>
        <span
          className="intro-promise whitespace-nowrap text-center text-[clamp(2.15rem,5.8vw,5rem)] font-medium leading-none tracking-tight"
          style={{
            backgroundImage: "linear-gradient(90deg, #df764c 0%, #b780bd 31%, #6f85e3 55%, #4c83df 72%, #142936 100%)",
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            color: "transparent",
            WebkitTextFillColor: "transparent",
          }}
        >
          Control. Confianza.
        </span>
      </div>

      <div className={`${frameClass} intro-frame--inventory`} style={hiddenFrame}>
        <h2 className="intro-inventory-message whitespace-nowrap text-center text-[clamp(1.6rem,4.7vw,4.25rem)] font-medium leading-none tracking-tight">
          Todo tu inventario, claro.
        </h2>
      </div>
    </div>
  );
}
