import { useEffect, useState } from 'react';

import { GALLERY_SLIDE_DURATION, gallerySlides } from '@/features/landing/components/Main/data/gallerySlides';

export default function useGalleryCarousel(isStarted: boolean) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (!isStarted || isPaused) return;
    const timer = window.setTimeout(() => {
      setActiveIndex((index) => (index + 1) % gallerySlides.length);
    }, GALLERY_SLIDE_DURATION);

    return () => window.clearTimeout(timer);
  }, [activeIndex, isPaused, isStarted]);

  return {
    activeIndex,
    activeSlide: gallerySlides[activeIndex],
    selectSlide: setActiveIndex,
    setIsPaused,
  };
}
