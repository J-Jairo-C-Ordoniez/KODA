import type { ReactNode } from 'react';
import Image from 'next/image';

import type { GallerySlide as GallerySlideData, GallerySlideLayout } from '@/features/landing/components/Main/data/gallerySlides';

interface GallerySlideProps {
  slide: GallerySlideData;
  isActive: boolean;
  onHoverChange: (isHovered: boolean) => void;
}

interface SlideLayoutProps {
  slide: GallerySlideData;
}

function SlideShell({ children, isActive, onHoverChange }: Pick<GallerySlideProps, 'isActive' | 'onHoverChange'> & { children: ReactNode }) {
  return (
    <article
      className={`absolute inset-0 overflow-hidden rounded-3xl border border-primary/10 shadow-sm transition-all duration-700 md:rounded-4xl ${isActive ? 'translate-x-0 opacity-100' : 'pointer-events-none translate-x-8 opacity-0'}`}
      aria-hidden={!isActive}
      role="group"
      aria-roledescription="slide"
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
    >
      {children}
    </article>
  );
}

function OverlayLayout({ slide }: SlideLayoutProps) {
  return (
    <>
      <Image
        src={slide.image.src}
        alt={slide.image.alt}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1280px) 90vw, 1152px"
        className="object-cover object-center"
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-52 bg-linear-to-b from-background/45 via-background/12 to-transparent"
        aria-hidden="true"
      />
      <header className="absolute inset-x-0 top-0 z-10 mx-auto max-w-xl px-5 pt-8 text-center sm:px-10 sm:pt-12">
        <h3 className="text-2xl font-semibold leading-[1.08] tracking-[-0.035em] text-primary sm:text-3xl">
          {slide.message}
        </h3>
      </header>
    </>
  );
}

function DeviceLayout({ slide }: SlideLayoutProps) {
  return (
    <div className="flex h-full flex-col bg-[#f5f5f7] px-5 pt-8 sm:px-10 sm:pt-12">
      <header className="relative z-10 max-w-xl text-left">
        <h3 className="text-2xl font-semibold leading-[1.08] tracking-[-0.035em] text-primary sm:text-3xl">
          {slide.message}
        </h3>
      </header>
      <div className="relative mt-4 min-h-0 flex-1 sm:mt-6">
        <Image
          src={slide.image.src}
          alt={slide.image.alt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 90vw, 1152px"
          className="object-cover object-bottom"
        />
      </div>
    </div>
  );
}

function InventoryLayout({ slide }: SlideLayoutProps) {
  return (
    <div className="flex h-full flex-col bg-background pt-8 sm:pt-10">
      <header className="mx-auto max-w-xl px-5 text-center sm:px-10">
        <h3 className="text-2xl font-semibold leading-[1.08] tracking-[-0.035em] text-primary sm:text-3xl">
          {slide.message}
        </h3>
      </header>
      <div className="relative mt-5 min-h-0 flex-1 overflow-hidden sm:mt-7">
        <div className="absolute bottom-0 left-0 h-[90%] w-[88%] overflow-hidden rounded-tr-3xl bg-[#e9e6e2] sm:w-[74%] sm:rounded-tr-4xl">
          <Image
            src={slide.image.src}
            alt={slide.image.alt}
            fill
            priority
            sizes="(max-width: 640px) 78vw, (max-width: 1280px) 67vw, 850px"
            className="object-cover object-[50%_52%]"
          />
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-linear-to-b from-white/12 to-transparent"
            aria-hidden="true"
          />
        </div>
      </div>
    </div>
  );
}

const slideLayouts: Record<GallerySlideLayout, (props: SlideLayoutProps) => ReactNode> = {
  inventory: InventoryLayout,
  overlay: OverlayLayout,
  device: DeviceLayout,
};

export default function GallerySlide({ slide, isActive, onHoverChange }: GallerySlideProps) {
  const Layout = slideLayouts[slide.layout];

  return (
    <SlideShell isActive={isActive} onHoverChange={onHoverChange}>
      <Layout slide={slide} />
    </SlideShell>
  );
}
