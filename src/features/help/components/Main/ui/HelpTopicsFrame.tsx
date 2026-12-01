"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";

import {
  buildSupportMailto,
  helpTopics,
} from "@/features/help/components/Main/data/helpContent";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function HelpTopicsFrame() {
  const frameRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const previousIndex = useRef(0);
  const hasMounted = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeTopic = helpTopics[activeIndex];

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const select = gsap.utils.selector(frameRef);
      const visual = select(".help-topics-visual");
      const navigation = select(".help-topics-navigation");
      const panel = select(".help-topics-panel");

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
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const previousTopic = previousIndex.current;
      const isInitialRender = !hasMounted.current;

      previousIndex.current = activeIndex;
      hasMounted.current = true;

      if (prefersReducedMotion || isInitialRender) return;

      const movement = activeIndex > previousTopic ? 26 : -26;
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

  const selectTopic = (index: number) => {
    if (index !== activeIndex) setActiveIndex(index);
  };

  const handleMenuKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight") nextIndex = (index + 1) % helpTopics.length;
    if (event.key === "ArrowLeft")
      nextIndex = (index - 1 + helpTopics.length) % helpTopics.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = helpTopics.length - 1;

    if (nextIndex === null) return;

    event.preventDefault();
    selectTopic(nextIndex);
    requestAnimationFrame(() =>
      document.getElementById(`help-tab-${helpTopics[nextIndex].id}`)?.focus()
    );
  };

  return (
    <article
      id="temas"
      ref={frameRef}
      className="relative flex min-h-svh items-center bg-background py-12 text-center sm:py-16 lg:py-20"
      aria-labelledby="help-topics-heading"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-12">
        <h2 id="help-topics-heading" className="sr-only">
          Áreas de ayuda en KODA
        </h2>

        <figure className="help-topics-visual relative mx-auto aspect-16/8 min-h-48 max-w-5xl overflow-hidden rounded-3xl bg-primary/5 shadow-[0_18px_50px_rgba(9,9,11,0.08)] sm:min-h-64 sm:rounded-4xl">
          <div ref={imageRef} className="absolute inset-0">
            <Image
              src={activeTopic.image.src}
              alt={activeTopic.image.alt}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1280px) 88vw, 1024px"
              className="object-cover object-center"
            />
          </div>
        </figure>

        <nav
          className="help-topics-navigation mt-5 flex justify-center sm:mt-6"
          aria-label="Áreas de tu tienda en KODA"
        >
          <div
            className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full bg-primary/7 p-1"
            role="tablist"
            aria-orientation="horizontal"
          >
            {helpTopics.map((topic, index) => {
              const isActive = index === activeIndex;

              return (
                <button
                  key={topic.id}
                  id={`help-tab-${topic.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`help-panel-${topic.id}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => selectTopic(index)}
                  onKeyDown={(event) => handleMenuKeyDown(event, index)}
                  className={`cursor-pointer whitespace-nowrap rounded-full px-3 py-2 text-base font-normal leading-relaxed outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-accent sm:px-5 sm:text-lg md:text-xl ${
                    isActive
                      ? "bg-primary text-background shadow-sm"
                      : "text-primary/75 hover:bg-primary/8 hover:text-primary"
                  }`}
                >
                  {topic.label}
                </button>
              );
            })}
          </div>
        </nav>

        {helpTopics.map((topic, index) => {
          const isActive = index === activeIndex;

          return (
            <div
              key={topic.id}
              ref={isActive ? panelRef : null}
              id={`help-panel-${topic.id}`}
              role="tabpanel"
              aria-labelledby={`help-tab-${topic.id}`}
              hidden={!isActive}
              className="help-topics-panel mx-auto mt-6 max-w-3xl sm:mt-7"
            >
              <h3 className="text-2xl font-semibold leading-[1.08] tracking-[-0.035em] text-primary sm:text-3xl">
                {topic.title}
              </h3>

              <p className="mt-3 text-pretty text-lg font-normal leading-relaxed text-primary/75 sm:text-xl md:text-2xl">
                {topic.summary}
              </p>

              <Link
                href={buildSupportMailto(topic.emailSubject)}
                className="mt-2 inline-flex items-center gap-1 text-lg font-normal leading-relaxed text-blue-600 transition-colors hover:text-blue-800 hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 sm:mt-3 sm:text-xl md:text-2xl"
              >
                {topic.actionLabel}
                <span aria-hidden="true">›</span>
              </Link>
            </div>
          );
        })}
      </div>
    </article>
  );
}
