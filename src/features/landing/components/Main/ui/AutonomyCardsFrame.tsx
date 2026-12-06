"use client";

import Image from "next/image";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";

import { autonomyCards } from "@/features/landing/components/Main/data/autonomyContent";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function AutonomyCardsFrame() {
  const frameRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);

  const updateScrollState = () => {
    const track = trackRef.current;
    if (!track) return;

    const { scrollLeft, scrollWidth, clientWidth } = track;
    setCanScrollPrev(scrollLeft > 8);
    setCanScrollNext(scrollLeft + clientWidth < scrollWidth - 8);
  };

  useEffect(() => {
    updateScrollState();
    window.addEventListener("resize", updateScrollState);
    return () => window.removeEventListener("resize", updateScrollState);
  }, []);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const select = gsap.utils.selector(frameRef);
      const cards = select(".autonomy-card-item");
      const controls = select(".autonomy-cards-controls");

      gsap.set(cards, { autoAlpha: 0, y: 28, scale: 0.98 });
      gsap.set(controls, { autoAlpha: 0, y: 12 });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: frameRef.current,
          start: "top 75%",
          end: "bottom 18%",
          toggleActions: "play reverse play reverse",
        },
        defaults: { ease: "power2.out" },
      });

      timeline
        .to(cards, { autoAlpha: 1, y: 0, scale: 1, duration: 0.65, stagger: 0.1 })
        .to(controls, { autoAlpha: 1, y: 0, duration: 0.45 }, "-=0.3");

      return () => timeline.kill();
    },
    { scope: frameRef }
  );

  const scrollByDirection = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;

    const step = Math.max(track.clientWidth * 0.72, 320);
    track.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  return (
    <article
      ref={frameRef}
      className="flex min-h-svh w-full flex-col justify-center py-16 sm:py-24"
      aria-label="Funciones para vender fuera del local y delegar"
    >
      <ul
        ref={trackRef}
        onScroll={updateScrollState}
        className="flex snap-x snap-proximity gap-8 overflow-x-auto px-6 pb-4 [scrollbar-width:none] sm:gap-10 sm:px-8 lg:gap-12 lg:pl-[35vw] lg:pr-16 [&::-webkit-scrollbar]:hidden"
      >
        {autonomyCards.map((card, index) => (
          <li
            key={card.id}
            className={`autonomy-card-item flex shrink-0 snap-start flex-col ${
              index === 0
                ? "w-[84vw] sm:w-[34rem] md:w-[40rem]"
                : "w-[80vw] sm:w-[26rem] md:w-[29rem]"
            }`}
          >
            <figure className="relative h-[22rem] w-full overflow-hidden rounded-3xl bg-primary/5 shadow-[0_14px_38px_rgba(9,9,11,0.08)] sm:h-[26rem] md:h-[29rem] md:rounded-4xl">
              <Image
                src={card.image.src}
                alt={card.image.alt}
                fill
                sizes={index === 0 ? "(max-width: 767px) 84vw, 640px" : "(max-width: 767px) 80vw, 464px"}
                className="object-cover object-center transition-transform duration-500 hover:scale-[1.03]"
              />
            </figure>

            <div className="mt-4 sm:mt-5">
              <h3 className="text-2xl font-semibold leading-[1.08] tracking-[-0.035em] text-primary sm:text-3xl">
                {card.title}
              </h3>
              <p className="mt-2 text-pretty text-lg font-normal leading-relaxed text-foreground/75 sm:text-xl md:text-2xl">
                {card.description}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <nav
        className="autonomy-cards-controls mx-auto mt-6 flex w-full max-w-7xl justify-end gap-3 px-6 sm:mt-8 sm:px-8 lg:px-12"
        aria-label="Desplazar tarjetas de autonomía"
      >
        <button
          type="button"
          onClick={() => scrollByDirection(-1)}
          disabled={!canScrollPrev}
          aria-label="Tarjeta anterior"
          className="grid size-10 place-items-center rounded-full bg-primary/8 text-primary transition-colors hover:bg-primary/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-35"
        >
          <CaretLeftIcon className="size-5" weight="bold" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => scrollByDirection(1)}
          disabled={!canScrollNext}
          aria-label="Siguiente tarjeta"
          className="grid size-10 place-items-center rounded-full bg-primary/8 text-primary transition-colors hover:bg-primary/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-35"
        >
          <CaretRightIcon className="size-5" weight="bold" aria-hidden="true" />
        </button>
      </nav>
    </article>
  );
}
