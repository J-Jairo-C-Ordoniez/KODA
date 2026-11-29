"use client";

import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';

import useGalleryAnimation from '@/features/landing/hooks/useGalleryAnimation';
import useGalleryCarousel from '@/features/landing/hooks/useGalleryCarousel';
import GallerySlide from '@/features/landing/components/Main/ui/GallerySlide';
import { gallerySlides } from '@/features/landing/components/Main/data/gallerySlides';

export default function GalleryCarousel() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isStarted, setIsStarted] = useState(false);
  const { activeIndex, activeSlide, selectSlide, setIsPaused } = useGalleryCarousel(isStarted);
  useGalleryAnimation(activeSlide.id, containerRef, isStarted);

  gsap.registerPlugin(ScrollTrigger);

  useGSAP(() => {
    const trigger = ScrollTrigger.create({
      trigger: containerRef.current,
      start: 'top 75%',
      once: true,
      onEnter: () => {
        selectSlide(0);
        setIsStarted(true);
      },
    });

    return () => trigger.kill();
  }, { scope: containerRef });

  return (
    <div
      ref={containerRef}
      className="relative mx-auto w-full max-w-6xl"
      role="region"
      aria-roledescription="carousel"
      aria-label="Funciones principales de Koda"
    >
      <div className="relative h-[68svh] min-h-135 max-h-175 overflow-hidden">
        {gallerySlides.map((slide, index) => (
          <GallerySlide
            key={slide.id}
            slide={slide}
            isActive={index === activeIndex}
            onHoverChange={setIsPaused}
          />
        ))}
      </div>

      <nav className="mt-6 flex justify-center" aria-label="Selector de funciones">
        <div className="flex items-center gap-2 rounded-full bg-primary/7 px-4 py-1.5">
          {gallerySlides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => selectSlide(index)}
              className={`group grid h-10 shrink-0 place-items-center rounded-full transition-colors hover:bg-primary/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${index === activeIndex ? 'w-16' : 'w-10'}`}
              aria-label={`Ver función: ${slide.message}`}
              aria-pressed={index === activeIndex}
            >
              <span className={`block rounded-full transition-all duration-300 ${index === activeIndex ? 'h-5 w-16 bg-primary' : 'h-5 w-5 bg-primary/45 group-hover:bg-primary/70'}`} />
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
