"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";

import { useLandingPlansContext } from "@/features/landing/context/LandingPlansContext";
import Loader from "@/shared/components/Loader";
import Error from "@/shared/components/Error";
import PlanCard from "@/features/landing/components/Main/ui/PlanCard";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function Plans() {
  const sectionRef = useRef<HTMLElement>(null);
  const { plans, isLoading, error, hasConfirmedNoPlans } = useLandingPlansContext();

  useGSAP(
    () => {
      if (!sectionRef.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const select = gsap.utils.selector(sectionRef);
      const title = select(".plans-title");
      const description = select(".plans-description");
      const cards = select(".plan-card-item");

      gsap.set(title, { autoAlpha: 0, y: 28, scale: 0.99 });
      gsap.set(description, { autoAlpha: 0, y: 16 });
      if (cards.length > 0) {
        gsap.set(cards, { autoAlpha: 0, y: 28, scale: 0.98 });
      }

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
        .to(title, { autoAlpha: 1, y: 0, scale: 1, duration: 0.75 })
        .to(description, { autoAlpha: 1, y: 0, duration: 0.6 }, "-=0.45");

      if (cards.length > 0) {
        timeline.to(
          cards,
          { autoAlpha: 1, y: 0, scale: 1, stagger: 0.12, duration: 0.65 },
          "-=0.3"
        );
      }

      return () => timeline.kill();
    },
    { scope: sectionRef, dependencies: [isLoading, error, plans.length, hasConfirmedNoPlans] }
  );

  if (hasConfirmedNoPlans) {
    return null;
  }

  return (
    <section
      id="plans"
      ref={sectionRef}
      className="relative flex min-h-svh flex-col justify-center overflow-hidden bg-background px-6 py-20 sm:px-8 sm:py-28 lg:px-12"
      aria-labelledby="plans-heading"
      aria-describedby="plans-description"
    >
      <div className="mx-auto w-full max-w-6xl">
        <header className="mx-auto max-w-3xl text-center">
          <h2
            id="plans-heading"
            className="plans-title text-[clamp(3.2rem,8vw,7.5rem)] font-medium leading-[0.92] tracking-tight text-primary"
          >
            Planes claros.
          </h2>
          <p
            id="plans-description"
            className="plans-description mx-auto mt-5 max-w-2xl text-lg font-normal leading-relaxed text-foreground/75 sm:mt-6 sm:text-xl md:text-2xl"
          >
            Sin contratos ni cobros ocultos. Elige el plan que va con tu tienda y cambia cuando quieras.
          </p>
        </header>

        {isLoading && (
          <div className="mt-14" role="status" aria-live="polite">
            <Loader />
            <span className="sr-only">Cargando planes...</span>
          </div>
        )}

        {!isLoading && error && (
          <div className="mt-14" role="alert">
            <Error message={error} />
          </div>
        )}

        {!isLoading && !error && plans.length > 0 && (
          <ul
            className="mt-14 grid grid-cols-1 items-stretch justify-center gap-6 sm:mt-16 md:grid-cols-2 lg:mx-auto lg:max-w-4xl lg:gap-8"
            aria-label="Planes disponibles en KODA"
          >
            {plans.map((plan) => (
              <li key={plan.planId} className="plan-card-item flex">
                <PlanCard plan={plan} isPopular={plan.name === "Empresarial"} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
