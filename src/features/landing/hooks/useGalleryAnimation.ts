import { RefObject } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { GallerySlideId } from '@/features/landing/components/Main/data/gallerySlides';

export default function useGalleryAnimation(
  activeSlideId: GallerySlideId,
  scope: RefObject<HTMLDivElement | null>,
  isStarted: boolean,
) {
  gsap.registerPlugin(ScrollTrigger);

  useGSAP(() => {
    if (!isStarted || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const select = gsap.utils.selector(scope);

    switch (activeSlideId) {
      case 'inventory':
        gsap.fromTo(select('.box-item'), { y: -18, opacity: 0.45, scale: 0.94 }, { y: 0, opacity: 1, scale: 1, duration: 2.2, stagger: 0.45, ease: 'power3.out', repeat: -1, repeatDelay: 4, yoyo: true });
        break;
      case 'credit':
        gsap.fromTo(select('.coin-item'), { y: -28, opacity: 0, rotation: -18 }, { y: 10, opacity: 1, rotation: 360, duration: 3.2, ease: 'power2.out', repeat: -1, repeatDelay: 4.5 });
        break;
      case 'sales':
        gsap.fromTo(select('.sale-item'), { y: 18, opacity: 0, scale: 0.92 }, { y: 0, opacity: 1, scale: 1, duration: 0.65, stagger: 0.12, ease: 'power2.out' });
        break;
      case 'whatsapp':
        gsap.fromTo(select('.chat-bubble'), { y: 12, opacity: 0, scale: 0.94 }, { y: 0, opacity: 1, scale: 1, duration: 1.8, stagger: 0.8, ease: 'power2.out', repeat: -1, repeatDelay: 4.8, yoyo: true });
        break;
      case 'sync':
        gsap.fromTo(select('.sync-item'), { opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1, duration: 0.75, stagger: 0.14, ease: 'power2.out' });
        break;
      case 'team':
        gsap.fromTo(select('.team-item'), { y: 18, opacity: 0, scale: 0.9 }, { y: 0, opacity: 1, scale: 1, duration: 0.65, stagger: 0.1, ease: 'back.out(1.5)' });
        break;
    }
  }, { scope, dependencies: [activeSlideId, isStarted] });
}
