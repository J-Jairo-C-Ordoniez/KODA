"use client";

import { useRef } from 'react';

import useGalleryAnimation from '@/features/landing/hooks/useGalleryAnimation';
import useGalleryCarousel from '@/features/landing/hooks/useGalleryCarousel';
import GallerySlide from '@/features/landing/components/Main/ui/GallerySlide';
import { gallerySlides } from '@/features/landing/components/Main/data/gallerySlides';

export default function GalleryCarousel() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { activeIndex, activeSlide, selectSlide, setIsPaused } = useGalleryCarousel();
  useGalleryAnimation(activeSlide.id, containerRef);

  return (
    <div
      ref={containerRef}
      className="relative w-full"
      role="region"
      aria-roledescription="carousel"
      aria-label="Funciones principales de Koda"
    >
      <div className="relative h-[58svh] min-h-105 max-h-140 overflow-hidden">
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
        <div className="flex items-center gap-3" role="tablist">
          {gallerySlides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => selectSlide(index)}
              className={`rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${index === activeIndex ? 'h-4 w-12 bg-primary' : 'h-4 w-4 bg-primary/25 hover:bg-primary/45'}`}
              aria-label={`Ver ${slide.title}`}
              aria-selected={index === activeIndex}
              role="tab"
            />
          ))}
        </div>
      </nav>
    </div>
  );
}
