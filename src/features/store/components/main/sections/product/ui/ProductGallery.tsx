'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { CaretLeftIcon, CaretRightIcon, PackageIcon } from '@phosphor-icons/react';
import type { StoreProductImage } from '@/features/store/api/store.api';

const AUTO_SLIDE_DURATION_MS = 6000;

interface Props {
  images: StoreProductImage[];
  activeImageIndex: number;
  onSelectImage: (index: number) => void;
  productName: string;
}

export default function ProductGallery({
  images,
  activeImageIndex,
  onSelectImage,
  productName,
}: Props) {
  const [isPaused, setIsPaused] = useState(false);
  const [isPointerOver, setIsPointerOver] = useState(false);
  const safeIndex = images.length > 0 ? Math.min(activeImageIndex, images.length - 1) : 0;
  const hasMultiple = images.length > 1;

  // Auto-rotación opcional igual que en la galería de la ruta Home (solo cuando hay > 1 imagen)
  useEffect(() => {
    if (!hasMultiple || isPaused || isPointerOver) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timer = window.setTimeout(() => {
      onSelectImage((safeIndex + 1) % images.length);
    }, AUTO_SLIDE_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [hasMultiple, isPaused, isPointerOver, safeIndex, images.length, onSelectImage]);

  const handlePrev = () => {
    if (!hasMultiple) return;
    onSelectImage(safeIndex === 0 ? images.length - 1 : safeIndex - 1);
  };

  const handleNext = () => {
    if (!hasMultiple) return;
    onSelectImage(safeIndex === images.length - 1 ? 0 : safeIndex + 1);
  };

  return (
    <div
      className="relative w-full"
      role="region"
      aria-roledescription="carousel"
      aria-label={`Galería de imágenes de ${productName}`}
    >
      <div
        className="relative h-[60svh] min-h-[24rem] max-h-[44rem] w-full overflow-hidden rounded-3xl bg-[#f5f5f7] sm:h-[66svh] md:rounded-4xl lg:h-[72svh]"
        onMouseEnter={() => setIsPointerOver(true)}
        onMouseLeave={() => setIsPointerOver(false)}
      >
        {images.length > 0 ? (
          images.map((img, idx) => {
            const isActive = idx === safeIndex;
            return (
              <article
                key={img.imageId || idx}
                aria-hidden={!isActive}
                role="group"
                aria-roledescription="slide"
                aria-label={`${idx + 1} de ${images.length}`}
                className={`absolute inset-0 flex items-center justify-center p-6 transition-all duration-700 sm:p-10 lg:p-14 ${
                  isActive
                    ? 'translate-x-0 opacity-100'
                    : 'pointer-events-none translate-x-8 opacity-0'
                }`}
              >
                <div className="relative h-full w-full">
                  <Image
                    src={img.content}
                    alt={`Vista ${idx + 1} de ${productName}`}
                    fill
                    priority={idx === 0}
                    sizes="(max-width: 1024px) 100vw, 72vw"
                    className="object-contain object-center drop-shadow-[0_18px_36px_rgba(9,9,11,0.12)]"
                  />
                </div>
              </article>
            );
          })
        ) : (
          <div
            role="img"
            aria-label="Imagen no disponible"
            className="flex h-full w-full flex-col items-center justify-center gap-3 text-primary/25"
          >
            <PackageIcon size={48} weight="light" aria-hidden="true" />
            <span className="text-sm font-medium text-primary/40">Sin imagen</span>
          </div>
        )}

        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Imagen anterior"
              className="absolute left-4 top-1/2 z-10 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-primary/8 text-primary/75 backdrop-blur-xs transition-colors hover:bg-primary/14 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:left-6 cursor-pointer"
            >
              <CaretLeftIcon size={18} weight="bold" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Siguiente imagen"
              className="absolute right-4 top-1/2 z-10 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-primary/8 text-primary/75 backdrop-blur-xs transition-colors hover:bg-primary/14 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:right-6 cursor-pointer"
            >
              <CaretRightIcon size={18} weight="bold" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setIsPaused((paused) => !paused)}
              aria-label={isPaused ? 'Reanudar rotación automática' : 'Pausar rotación automática'}
              aria-pressed={isPaused}
              className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2 rounded-full bg-background/90 px-3 py-1.5 text-xs font-medium text-primary shadow-sm backdrop-blur-xs transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
            >
              {isPaused ? 'Reanudar' : 'Pausar'}
            </button>
          </>
        )}
      </div>

      {hasMultiple && (
        <nav className="mt-5 flex justify-center" aria-label="Selector de imágenes">
          <div className="flex items-center gap-2 rounded-full bg-primary/7 px-3.5 py-1.5">
            {images.map((img, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={img.imageId || idx}
                  type="button"
                  onClick={() => onSelectImage(idx)}
                  className={`group grid h-8 shrink-0 place-items-center rounded-full transition-colors hover:bg-primary/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer ${
                    isActive ? 'w-14' : 'w-8'
                  }`}
                  aria-label={`Ver imagen ${idx + 1} de ${images.length}`}
                  aria-pressed={isActive}
                >
                  <span
                    className={`block rounded-full transition-all duration-300 ${
                      isActive
                        ? 'h-3.5 w-12 bg-primary'
                        : 'h-3.5 w-3.5 bg-primary/40 group-hover:bg-primary/70'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
