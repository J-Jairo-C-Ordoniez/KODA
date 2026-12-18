'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  STORE_GALLERY_DURATION,
  storeGalleryItems,
} from '@/features/store/components/main/sections/catalog/main/data/storeGallerySlides';

gsap.registerPlugin(useGSAP);

interface Props {
  businessName: string;
}

export default function StoreHero({ businessName }: Props) {
  const heroRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timer = window.setTimeout(() => {
      setActiveIndex((index) => (index + 1) % storeGalleryItems.length);
    }, STORE_GALLERY_DURATION);

    return () => window.clearTimeout(timer);
  }, [activeIndex, isPaused]);

  useGSAP(
    () => {
      const currentItem = storeGalleryItems[activeIndex];
      if (!currentItem || currentItem.kind !== 'text') return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const textEl = heroRef.current?.querySelector<HTMLElement>(
        `[data-hero-text="${currentItem.id}"]`
      );
      if (!textEl) return;

      gsap.fromTo(
        textEl,
        { autoAlpha: 0, y: 18, scale: 0.98 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.75, ease: 'power2.out', clearProps: 'transform' }
      );
    },
    { scope: heroRef, dependencies: [activeIndex] }
  );

  return (
    <section
      ref={heroRef}
      aria-roledescription="carousel"
      aria-label={`Presentación de ${businessName}`}
      className="relative h-[calc(100svh-52px)] min-h-[34rem] w-full overflow-hidden bg-background"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {storeGalleryItems.map((item, index) => {
        const isActive = index === activeIndex;

        return (
          <article
            key={item.id}
            aria-hidden={!isActive}
            role="group"
            aria-roledescription="slide"
            className={`absolute inset-0 transition-all duration-700 motion-reduce:transition-none ${
              isActive
                ? 'translate-x-0 opacity-100'
                : 'pointer-events-none translate-x-8 opacity-0'
            }`}
          >
            {item.kind === 'image' ? (
              <div className="relative h-full w-full">
                <Image
                  src={item.image.src}
                  alt={item.image.alt}
                  fill
                  loading={index === 0 ? 'eager' : undefined}
                  sizes="100vw"
                  className="object-cover object-center"
                />
              </div>
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-background px-6 pb-20 text-center sm:px-10 lg:px-20">
                {item.variant === 'gradient' ? (
                  <h2
                    data-hero-text={item.id}
                    className="max-w-5xl text-[clamp(2.35rem,6.5vw,5.5rem)] font-medium leading-[0.98] tracking-tight"
                    style={{
                      backgroundImage:
                        'linear-gradient(90deg, #df764c 0%, #b780bd 31%, #6f85e3 55%, #4c83df 72%, #142936 100%)',
                      backgroundClip: 'text',
                      WebkitBackgroundClip: 'text',
                      color: 'transparent',
                      WebkitTextFillColor: 'transparent',
                    }}
                  >
                    {item.title}
                  </h2>
                ) : (
                  <h2
                    data-hero-text={item.id}
                    className="max-w-5xl text-[clamp(2.35rem,6.5vw,5.5rem)] font-medium leading-[0.98] tracking-tight text-primary"
                  >
                    {item.title}
                  </h2>
                )}
              </div>
            )}
          </article>
        );
      })}

      <nav
        aria-label="Selector de galería"
        className="pointer-events-auto absolute inset-x-0 bottom-6 z-20 flex justify-center px-4 sm:bottom-8"
      >
        <div className="flex items-center gap-2 rounded-full bg-primary/7 px-4 py-1.5">
          {storeGalleryItems.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`group grid h-10 shrink-0 place-items-center rounded-full transition-colors hover:bg-primary/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer ${
                index === activeIndex ? 'w-16' : 'w-10'
              }`}
              aria-label={
                item.kind === 'image'
                  ? `Ver imagen: ${item.label}`
                  : `Ver mensaje: ${item.title}`
              }
              aria-pressed={index === activeIndex}
            >
              <span
                className={`block rounded-full transition-all duration-300 ${
                  index === activeIndex
                    ? 'h-5 w-16 bg-primary'
                    : 'h-5 w-5 bg-primary/45 group-hover:bg-primary/70'
                }`}
              />
            </button>
          ))}
        </div>
      </nav>
    </section>
  );
}
