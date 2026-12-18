'use client';

import Image from 'next/image';
import { PackageIcon } from '@phosphor-icons/react';
import type { StoreProductImage } from '@/features/store/api/store.api';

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
  const currentImage = images[activeImageIndex]?.content || images[0]?.content;

  return (
    <figure
      aria-label={`Galería de imágenes de ${productName}`}
      className="flex w-full flex-col gap-4 m-0"
    >
      <div className="relative aspect-[4/4.6] w-full overflow-hidden rounded-3xl bg-primary/5 shadow-[0_18px_50px_rgba(9,9,11,0.08)] md:rounded-4xl">
        {currentImage ? (
          <Image
            src={currentImage}
            alt={`Vista ${activeImageIndex + 1} de ${productName}`}
            fill
            className="object-cover object-center transition-all duration-500"
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        ) : (
          <div
            role="img"
            aria-label="Imagen no disponible"
            className="flex h-full w-full flex-col items-center justify-center gap-3 text-primary/20"
          >
            <PackageIcon size={48} weight="light" aria-hidden="true" />
            <span className="text-xs font-medium text-primary/35">Sin imagen</span>
          </div>
        )}
      </div>

      {images.length > 1 && (
        <figcaption className="w-full">
          <ul
            aria-label="Imágenes secundarias de la prenda"
            className="flex items-center gap-3 overflow-x-auto py-1 list-none p-0 m-0"
          >
            {images.map((img, idx) => {
              const isSelected = activeImageIndex === idx;
              return (
                <li key={img.imageId || idx} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectImage(idx)}
                    aria-label={`Ver imagen ${idx + 1} de ${images.length}`}
                    aria-current={isSelected ? 'true' : 'false'}
                    className={`relative h-20 w-16 overflow-hidden rounded-2xl bg-primary/5 transition-all cursor-pointer ${
                      isSelected
                        ? 'opacity-100 ring-2 ring-[#4c83df] ring-offset-2 ring-offset-background'
                        : 'opacity-50 hover:opacity-85'
                    }`}
                  >
                    <Image
                      src={img.content}
                      alt=""
                      fill
                      sizes="64px"
                      className="object-cover object-center"
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </figcaption>
      )}
    </figure>
  );
}
