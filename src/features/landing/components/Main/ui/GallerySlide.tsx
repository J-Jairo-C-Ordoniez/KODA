import Image from 'next/image';

import RenderVisual from '@/features/landing/components/Main/ui/RenderVisual';
import { GallerySlideId } from '@/features/landing/components/Main/data/gallerySlides';

interface GallerySlideProps {
  slide: {
    id: GallerySlideId;
    message: string;
  };
  isActive: boolean;
  onHoverChange: (isHovered: boolean) => void;
}

export default function GallerySlide({ slide, isActive, onHoverChange }: GallerySlideProps) {
  const isInventorySlide = slide.id === 'inventory';
  const isSalesSlide = slide.id === 'sales';
  const isPhotoSlide = isInventorySlide || isSalesSlide;

  return (
    <article
      className={`absolute inset-0 flex flex-col overflow-hidden rounded-3xl border border-primary/10 shadow-sm transition-all duration-700 md:rounded-4xl ${isPhotoSlide ? 'bg-background pt-8 sm:pt-10' : 'bg-background p-5 sm:p-8 md:p-10'} ${isActive ? 'translate-x-0 opacity-100' : 'pointer-events-none translate-x-8 opacity-0'}`}
      aria-hidden={!isActive}
      role="group"
      aria-roledescription="slide"
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
    >
      <header className={`mx-auto max-w-xl text-center ${isPhotoSlide ? 'px-5 sm:px-10' : ''}`}>
        <h3 className="text-2xl font-semibold leading-[1.08] tracking-[-0.035em] text-primary sm:text-3xl">
          {slide.message}
        </h3>
      </header>

      {isInventorySlide ? (
        <div className="relative mt-5 min-h-0 flex-1 overflow-hidden sm:mt-7">
          <div className="absolute bottom-0 left-0 h-[90%] w-[88%] overflow-hidden rounded-tr-3xl bg-[#e9e6e2] sm:h-[90%] sm:w-[74%] sm:rounded-tr-4xl">
            <Image
              src="/galleryInventory.png"
              alt="Una persona organiza el inventario de su tienda desde Koda en un portátil."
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
      ) : isSalesSlide ? (
        <div className="relative mt-5 min-h-0 flex-1 overflow-hidden sm:mt-7">
          <div className="absolute inset-x-0 bottom-0 h-[92%] overflow-hidden bg-[#e6ddd4]">
            <Image
              src="/gallerySales.png"
              alt="Una vendedora atiende a un cliente durante una venta de ropa con Koda."
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1280px) 90vw, 1152px"
              className="object-cover object-center"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-[#9b8068]/[0.035] mix-blend-multiply"
              aria-hidden="true"
            />
          </div>
        </div>
      ) : (
        <div className="gallery-animation flex min-h-0 flex-1 items-center justify-center pt-4 sm:pt-6">
          {isActive && <RenderVisual id={slide.id} />}
        </div>
      )}
    </article>
  );
}
