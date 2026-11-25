import { RefObject } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';

import { GallerySlideId } from '@/features/landing/components/Main/data/gallerySlides';

export default function useGalleryAnimation(
  activeSlideId: GallerySlideId,
  scope: RefObject<HTMLDivElement | null>,
) {
  useGSAP(() => {
    const select = gsap.utils.selector(scope);

    switch (activeSlideId) {
      case 'inventory':
        gsap.fromTo(select('.box-item'), { y: -18, opacity: 0.45, scale: 0.94 }, { y: 0, opacity: 1, scale: 1, duration: 2.2, stagger: 0.45, ease: 'power3.out', repeat: -1, repeatDelay: 4, yoyo: true });
        break;
      case 'credit':
        gsap.fromTo(select('.coin-item'), { y: -28, opacity: 0, rotation: -18 }, { y: 10, opacity: 1, rotation: 360, duration: 3.2, ease: 'power2.out', repeat: -1, repeatDelay: 4.5 });
        break;
      case 'whatsapp':
        gsap.fromTo(select('.chat-bubble'), { y: 12, opacity: 0, scale: 0.94 }, { y: 0, opacity: 1, scale: 1, duration: 1.8, stagger: 0.8, ease: 'power2.out', repeat: -1, repeatDelay: 4.8, yoyo: true });
        break;
      case 'metrics':
        gsap.fromTo(select('.chart-bar'), { scaleY: 0, transformOrigin: 'bottom' }, { scaleY: 1, duration: 1.8, stagger: 0.35, ease: 'power2.out', repeat: -1, repeatDelay: 4.5, yoyo: true });
        break;
    }
  }, { scope, dependencies: [activeSlideId] });
}
