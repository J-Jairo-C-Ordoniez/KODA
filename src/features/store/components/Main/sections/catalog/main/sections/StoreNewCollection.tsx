'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import type { StoreProductCardItem } from '@/features/store/api/store.api';
import ProductCard from '@/features/store/components/Main/sections/catalog/main/ui/ProductCard';
import { useStoreNewCollection } from '@/features/store/hooks/useStoreNewCollection';

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface Props {
  slug: string;
  whatsApp?: string;
  initialItems?: StoreProductCardItem[];
}

export default function StoreNewCollection({ slug, whatsApp, initialItems }: Props) {
  const frameRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const { items, isLoading, hasLoaded, error, useInitialSnapshot, refetch } =
    useStoreNewCollection(slug, initialItems);
  const collectionKey = useMemo(
    () => items.map((item) => item.variantId).join(','),
    [items]
  );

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
  }, [collectionKey, updateScrollState]);

  useGSAP(
    () => {
      if (items.length === 0) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const select = gsap.utils.selector(frameRef);
      const heading = select('.store-new-collection-heading');
      const cards = select('.store-new-collection-item');
      const controls = select('.store-new-collection-controls');

      if (cards.length === 0) return;

      gsap.set(heading, { autoAlpha: 0, y: 20 });
      gsap.set(cards, { autoAlpha: 0, y: 28, scale: 0.98 });
      gsap.set(controls, { autoAlpha: 0, y: 12 });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: frameRef.current,
          start: 'top 80%',
          end: 'bottom 18%',
          toggleActions: 'play reverse play reverse',
        },
        defaults: { ease: 'power2.out' },
      });

      timeline
        .to(heading, { autoAlpha: 1, y: 0, duration: 0.55 })
        .to(cards, { autoAlpha: 1, y: 0, scale: 1, duration: 0.65, stagger: 0.08 }, '-=0.3')
        .to(controls, { autoAlpha: 1, y: 0, duration: 0.45 }, '-=0.3');

      ScrollTrigger.refresh();

      return () => timeline.kill();
    },
    { scope: frameRef, dependencies: [collectionKey] }
  );

  const scrollByDirection = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;

    const step = Math.max(track.clientWidth * 0.72, 320);
    track.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  if ((hasLoaded || initialItems !== undefined) && !isLoading && !error && items.length === 0) {
    return null;
  }

  return (
    <section
      ref={frameRef}
      aria-label="Nueva colección"
      className="flex min-h-svh w-full flex-col justify-center py-16 sm:py-24"
    >
      <header className="store-new-collection-heading mx-auto w-full max-w-6xl px-4 pb-4 text-center sm:px-6 sm:pb-6">
        <h2 className="text-3xl font-bold leading-tight tracking-tight text-primary sm:text-4xl">
          Nueva colección
        </h2>
      </header>

      {error && items.length === 0 && !isLoading ? (
        <div
          role="alert"
          className="mx-auto flex max-w-md flex-col items-center gap-4 px-6 py-12 text-center"
        >
          <p className="text-sm text-foreground/75">{error}</p>
          <button
            type="button"
            onClick={refetch}
            className="cursor-pointer rounded-full border border-primary/20 px-5 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Reintentar
          </button>
        </div>
      ) : !useInitialSnapshot && (isLoading || !hasLoaded) && items.length === 0 ? (
        <ul
          aria-hidden="true"
          className="flex gap-8 overflow-hidden px-6 pt-6 pb-16 sm:gap-10 sm:px-8 lg:gap-12 lg:pl-[35vw] lg:pr-16"
        >
          {Array.from({ length: 4 }, (_, idx) => (
            <li
              key={idx}
              className="w-[84vw] shrink-0 sm:w-[24rem] md:w-[26rem] lg:w-[28rem]"
            >
              <div className="h-[31rem] w-full animate-pulse rounded-3xl bg-primary/6 sm:h-[34rem] md:h-[36rem] lg:h-[38rem] md:rounded-4xl" />
            </li>
          ))}
        </ul>
      ) : (
        <>
          <ul
            ref={trackRef}
            onScroll={updateScrollState}
            className="flex snap-x snap-proximity scroll-pl-6 gap-8 overflow-x-auto px-6 pt-6 pb-16 [scrollbar-width:none] sm:scroll-pl-8 sm:gap-10 sm:px-8 lg:scroll-pl-16 lg:gap-12 lg:pl-[35vw] lg:pr-16 [&::-webkit-scrollbar]:hidden"
          >
            {items.map((product, index) => (
              <li
                key={product.variantId}
                className="store-new-collection-item w-[84vw] shrink-0 snap-start sm:w-[24rem] md:w-[26rem] lg:w-[28rem]"
              >
                <ProductCard
                  product={product}
                  slug={slug}
                  whatsApp={whatsApp}
                  eager={index < 2}
                  paletteIndex={index}
                />
              </li>
            ))}
          </ul>

          <nav
            className="store-new-collection-controls mx-auto mt-0 flex w-full max-w-7xl justify-end gap-3 px-6 sm:px-8 lg:px-12"
            aria-label="Desplazar nueva colección"
          >
            <button
              type="button"
              onClick={() => scrollByDirection(-1)}
              disabled={!canScrollPrev}
              aria-label="Prenda anterior"
              className="grid size-10 place-items-center rounded-full bg-primary/8 text-primary transition-colors hover:bg-primary/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
            >
              <CaretLeftIcon className="size-5" weight="bold" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => scrollByDirection(1)}
              disabled={!canScrollNext}
              aria-label="Siguiente prenda"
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
