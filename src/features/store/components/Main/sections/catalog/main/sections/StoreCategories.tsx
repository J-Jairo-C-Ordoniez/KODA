'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { CaretLeftIcon, CaretRightIcon, PackageIcon } from '@phosphor-icons/react';
import type { StoreCategoryFacet } from '@/features/store/api/store.api';
import { getFashionCardPalette } from '@/features/store/utils/fashionPalettes';

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface Props {
  slug: string;
  categories: StoreCategoryFacet[];
  isLoading: boolean;
}

export default function StoreCategories({ slug, categories, isLoading }: Props) {
  const frameRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const updateScrollState = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const { scrollLeft, scrollWidth, clientWidth } = track;
    setCanScrollPrev(scrollLeft > 8);
    setCanScrollNext(scrollLeft + clientWidth < scrollWidth - 8);
  }, []);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(updateScrollState);
    window.addEventListener('resize', updateScrollState);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [categories.length, updateScrollState]);

  useGSAP(
    () => {
      if (categories.length === 0) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const select = gsap.utils.selector(frameRef);
      const cards = select('.store-category-item');
      const controls = select('.store-categories-controls');

      if (cards.length === 0) return;

      gsap.set(cards, { autoAlpha: 0, y: 28, scale: 0.98 });
      gsap.set(controls, { autoAlpha: 0, y: 12 });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: frameRef.current,
          start: 'top 78%',
          end: 'bottom 18%',
          toggleActions: 'play reverse play reverse',
        },
        defaults: { ease: 'power2.out' },
      });

      timeline
        .to(cards, { autoAlpha: 1, y: 0, scale: 1, duration: 0.65, stagger: 0.08 })
        .to(controls, { autoAlpha: 1, y: 0, duration: 0.45 }, '-=0.3');

      return () => timeline.kill();
    },
    { scope: frameRef, dependencies: [categories.length] }
  );

  const scrollByDirection = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;

    const step = Math.max(track.clientWidth * 0.72, 320);
    track.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  if (!isLoading && categories.length === 0) {
    return null;
  }

  return (
    <section
      ref={frameRef}
      aria-label="Categorías de la tienda"
      className="flex min-h-[min(100svh,44rem)] w-full flex-col justify-center py-16 sm:min-h-[min(100svh,52rem)] sm:py-24"
    >
      {isLoading && categories.length === 0 ? (
        <ul
          aria-hidden="true"
          className="flex gap-8 overflow-hidden px-6 pt-8 pb-16 sm:gap-10 sm:px-8 lg:gap-12 lg:pl-[35vw] lg:pr-16"
        >
          {Array.from({ length: 4 }, (_, idx) => (
            <li
              key={idx}
              className="w-[84vw] shrink-0 sm:w-[24rem] md:w-[26rem] lg:w-[28rem]"
            >
              <div className="h-[66svh] min-h-[28rem] max-h-[40rem] w-full animate-pulse rounded-3xl bg-primary/6 md:rounded-4xl" />
            </li>
          ))}
        </ul>
      ) : (
        <>
          <ul
            ref={trackRef}
            onScroll={updateScrollState}
            className="flex snap-x snap-proximity scroll-pl-6 gap-8 overflow-x-auto px-6 pt-8 pb-16 [scrollbar-width:none] sm:scroll-pl-8 sm:gap-10 sm:px-8 lg:scroll-pl-16 lg:gap-12 lg:pl-[35vw] lg:pr-16 [&::-webkit-scrollbar]:hidden"
          >
            {categories.map((category, index) => {
              const palette = getFashionCardPalette(index);

              return (
                <li
                  key={category.categoryId}
                  className="store-category-item w-[84vw] shrink-0 snap-start sm:w-[24rem] md:w-[26rem] lg:w-[28rem]"
                >
                  <Link
                    href={`/${slug}?category=${encodeURIComponent(category.name.toLowerCase())}`}
                    style={{ backgroundColor: palette.top }}
                    className="group relative flex h-[66svh] min-h-[28rem] max-h-[40rem] w-full flex-col overflow-hidden rounded-3xl p-6 shadow-[0_14px_38px_rgba(9,9,11,0.08)] transition-shadow duration-300 hover:shadow-[0_20px_50px_rgba(9,9,11,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 sm:p-8 md:rounded-4xl"
                  >
                    <div
                      aria-hidden="true"
                      style={{ backgroundColor: palette.bottom }}
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[36%]"
                    />

                    <header className="relative z-10">
                      <h3
                        style={{ color: palette.text }}
                        className="text-2xl font-semibold leading-[1.08] tracking-[-0.035em] sm:text-3xl"
                      >
                        {category.name}
                      </h3>
                    </header>

                    <div className="relative z-10 mt-5 min-h-0 flex-1 px-2 pb-2 sm:mt-6 sm:px-4 sm:pb-3">
                      {category.image ? (
                        <div className="relative h-full w-full overflow-hidden rounded-2xl">
                          <Image
                            src={category.image}
                            alt={category.name}
                            fill
                            sizes="(max-width: 639px) 78vw, (max-width: 767px) 340px, 400px"
                            className="object-contain object-bottom drop-shadow-[0_16px_28px_rgba(9,9,11,0.14)] transition-transform duration-500 group-hover:scale-[1.04]"
                          />
                        </div>
                      ) : (
                        <div
                          style={{ color: palette.text }}
                          className="flex h-full w-full items-center justify-center opacity-25"
                        >
                          <PackageIcon size={44} weight="light" aria-hidden="true" />
                        </div>
                      )}
                    </div>

                    <span
                      aria-hidden="true"
                      className="absolute right-5 bottom-5 z-20 grid size-9 place-items-center rounded-full bg-background/90 text-primary shadow-sm backdrop-blur-xs transition-transform duration-300 group-hover:translate-x-0.5 sm:right-6 sm:bottom-6"
                    >
                      <CaretRightIcon size={15} weight="bold" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <nav
            className="store-categories-controls mx-auto mt-0 flex w-full max-w-7xl justify-end gap-3 px-6 sm:px-8 lg:px-12"
            aria-label="Desplazar categorías"
          >
            <button
              type="button"
              onClick={() => scrollByDirection(-1)}
              disabled={!canScrollPrev}
              aria-label="Categoría anterior"
              className="grid size-10 place-items-center rounded-full bg-primary/8 text-primary transition-colors hover:bg-primary/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
            >
              <CaretLeftIcon className="size-5" weight="bold" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => scrollByDirection(1)}
              disabled={!canScrollNext}
              aria-label="Siguiente categoría"
              className="grid size-10 place-items-center rounded-full bg-primary/8 text-primary transition-colors hover:bg-primary/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
            >
              <CaretRightIcon className="size-5" weight="bold" aria-hidden="true" />
            </button>
          </nav>
        </>
      )}
    </section>
  );
}
