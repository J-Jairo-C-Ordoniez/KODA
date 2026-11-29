"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";

import { problemSlides } from "@/features/landing/components/Main/data/problemSlides";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function ProblemCardsFrame() {
  const frameRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const previousIndex = useRef(0);
  const hasMounted = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeSlide = problemSlides[activeIndex];

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const select = gsap.utils.selector(frameRef);
      const visual = select(".problem-cards-visual");
      const navigation = select(".problem-cards-navigation");
      const panel = select(".problem-cards-panel");

      gsap.set([visual, navigation, panel], { autoAlpha: 0, y: 24 });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: frameRef.current,
          start: "top 72%",
          once: true,
        },
        defaults: { ease: "power2.out" },
      });

      timeline
        .to(visual, { autoAlpha: 1, y: 0, duration: 0.7 })
        .to(navigation, { autoAlpha: 1, y: 0, duration: 0.4 }, "-=0.35")
        .to(panel, { autoAlpha: 1, y: 0, duration: 0.45 }, "-=0.2");

      return () => timeline.kill();
    },
    { scope: frameRef }
  );

  useGSAP(
    () => {
      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const previousSlide = previousIndex.current;
      const isInitialRender = !hasMounted.current;

      previousIndex.current = activeIndex;
      hasMounted.current = true;

      if (prefersReducedMotion || isInitialRender) return;

      const movement = activeIndex > previousSlide ? 26 : -26;
      const timeline = gsap.timeline({ defaults: { ease: "power2.out" } });

      timeline
        .fromTo(
          imageRef.current,
          { autoAlpha: 0.72, scale: 1.045, y: movement / 2 },
          { autoAlpha: 1, scale: 1, y: 0, duration: 0.5 }
        )
        .fromTo(
          panelRef.current,
          { autoAlpha: 0, y: movement },
          { autoAlpha: 1, y: 0, duration: 0.42 },
          "<0.1"
        );

      return () => timeline.kill();
    },
    { scope: frameRef, dependencies: [activeIndex], revertOnUpdate: true }
  );

  const selectSlide = (index: number) => {
    if (index !== activeIndex) setActiveIndex(index);
  };

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight") nextIndex = (index + 1) % problemSlides.length;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + problemSlides.length) % problemSlides.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = problemSlides.length - 1;

    if (nextIndex === null) return;

    event.preventDefault();
    selectSlide(nextIndex);
    requestAnimationFrame(() => document.getElementById(`problem-tab-${problemSlides[nextIndex].id}`)?.focus());
  };

  return (
    <article
      ref={frameRef}
      className="relative flex min-h-svh items-center bg-background py-12 text-center sm:py-16 lg:py-20"
      aria-labelledby="problem-cards-heading"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-12">
        <h3
          id="problem-cards-heading"
          className="sr-only"
        >
          Situaciones que complican el día a día de tu tienda
        </h3>

        <figure className="problem-cards-visual relative mx-auto aspect-16/8 min-h-48 max-w-5xl overflow-hidden rounded-3xl bg-primary/5 shadow-[0_18px_50px_rgba(9,9,11,0.08)] sm:min-h-64 sm:rounded-4xl">
          <div
            ref={imageRef}
            className="absolute inset-0"
          >
            <Image
              src={activeSlide.image.src}
              alt={activeSlide.image.alt}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1280px) 88vw, 1024px"
              className="object-cover object-center"
            />
          </div>
        </figure>

        <nav className="problem-cards-navigation mt-5 flex justify-center sm:mt-6" aria-label="Situaciones comunes en una tienda">
          <div className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full bg-primary/7 p-1" role="tablist" aria-orientation="horizontal">
            {problemSlides.map((slide, index) => {
              const isActive = index === activeIndex;

              return (
                <button
                  key={slide.id}
                  id={`problem-tab-${slide.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`problem-panel-${slide.id}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => selectSlide(index)}
                  onKeyDown={(event) => handleMenuKeyDown(event, index)}
                  className={`rounded-full px-3 py-2 text-base font-normal leading-relaxed outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-accent sm:px-5 sm:text-lg md:text-xl ${isActive ? "bg-primary text-background shadow-sm" : "text-foreground/75 hover:bg-primary/8 hover:text-foreground"}`}
                >
                  {slide.menuLabel}
                </button>
              );
            })}
          </div>
        </nav>

        {problemSlides.map((slide, index) => {
          const isActive = index === activeIndex;

          return (
            <div
              key={slide.id}
              ref={isActive ? panelRef : null}
              id={`problem-panel-${slide.id}`}
              role="tabpanel"
              aria-labelledby={`problem-tab-${slide.id}`}
              hidden={!isActive}
              className="problem-cards-panel mx-auto mt-6 max-w-3xl sm:mt-7"
            >
              <h4 className="text-2xl font-semibold leading-[1.08] tracking-[-0.035em] text-primary sm:text-3xl">
                {slide.title}
              </h4>
              <p className="mt-3 text-pretty text-base font-normal leading-relaxed text-foreground/75 sm:text-lg md:text-xl">
                {slide.description}
              </p>
            </div>
          );
        })}
      </div>
    </article>
  );
}
