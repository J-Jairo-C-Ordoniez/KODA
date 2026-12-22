import { useEffect, useReducer } from 'react';

import { GALLERY_SLIDE_DURATION, gallerySlides } from '@/features/landing/components/Main/data/gallerySlides';

export default function useGalleryCarousel(isStarted: boolean) {
  const [state, dispatch] = useReducer(
    (
      current: { activeIndex: number; isPaused: boolean },
      action:
        | { type: 'NEXT' }
        | { type: 'SELECT'; index: number }
        | { type: 'SET_PAUSED'; isPaused: boolean }
    ) => {
      switch (action.type) {
        case 'NEXT':
          return { ...current, activeIndex: (current.activeIndex + 1) % gallerySlides.length };
        case 'SELECT':
          return {
            ...current,
            activeIndex: Math.max(0, Math.min(action.index, gallerySlides.length - 1)),
          };
        case 'SET_PAUSED':
          return { ...current, isPaused: action.isPaused };
        default:
          return current;
      }
    },
    { activeIndex: 0, isPaused: false }
  );

  useEffect(() => {
    if (!isStarted || state.isPaused) return;
    const timer = window.setTimeout(() => {
      dispatch({ type: 'NEXT' });
    }, GALLERY_SLIDE_DURATION);

    return () => window.clearTimeout(timer);
  }, [state.activeIndex, state.isPaused, isStarted]);

  return {
    activeIndex: state.activeIndex,
    activeSlide: gallerySlides[state.activeIndex],
    selectSlide: (index: number) => dispatch({ type: 'SELECT', index }),
    setIsPaused: (isPaused: boolean) => dispatch({ type: 'SET_PAUSED', isPaused }),
  };
}
