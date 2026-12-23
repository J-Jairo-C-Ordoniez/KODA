'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import type {
  StorefrontAboutData,
  StorefrontProfile,
} from '@/features/store/api/store.api';
import AboutHero from './ui/AboutHero';
import AboutSocialLinks from './ui/AboutSocialLinks';

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface Props {
  tenant: StorefrontProfile;
  slug: string;
  about: StorefrontAboutData | null;
}

export default function AboutView({ tenant, slug, about }: Props) {
  const containerRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const select = gsap.utils.selector(containerRef);
      const heroTargets = select('[data-about-hero-reveal]');

      if (heroTargets.length > 0) {
        gsap.fromTo(
          heroTargets,
          { autoAlpha: 0, y: 20 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: 'power2.out',
            clearProps: 'transform',
          }
        );
      }

      const bands = select('[data-about-band]');
      bands.forEach((band) => {
        const items = band.querySelectorAll('[data-about-reveal]');
        if (items.length === 0) return;

        gsap.fromTo(
          items,
          { autoAlpha: 0, y: 24 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: band,
              start: 'top 80%',
              toggleActions: 'play none none none',
            },
          }
        );
      });
    },
    { scope: containerRef }
  );

  return (
    <article
      ref={containerRef}
      aria-label={`Información sobre ${tenant.businessName}`}
      className="w-full overflow-x-clip bg-background text-foreground"
    >
      <AboutHero
        slug={slug}
        businessName={tenant.businessName}
        type={tenant.type}
        description={tenant.description}
        logo={tenant.logo}
        whatsApp={tenant.whatsApp}
        memberSinceYear={about?.memberSinceYear ?? null}
      />

      {tenant.socialLinks && (
        <AboutSocialLinks
          businessName={tenant.businessName}
          socialLinks={tenant.socialLinks}
        />
      )}
    </article>
  );
}
