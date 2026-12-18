'use client';

import Image from 'next/image';
import Link from 'next/link';
import { PackageIcon, PlusIcon, WhatsappLogoIcon } from '@phosphor-icons/react';
import type { StoreProductCardItem } from '@/features/store/api/store.api';
import { formatAttributeLabel, resolveColorHex } from '@/features/store/utils/colorSwatch';
import { resolveGarmentCardPalette } from '@/features/store/utils/fashionPalettes';
import { formatCurrency } from '@/lib/formatters';
import { useStorefrontStore } from '@/store/useStorefrontStore';

interface Props {
  product: StoreProductCardItem;
  slug: string;
  whatsApp?: string;
  eager?: boolean;
  paletteIndex?: number;
}

export default function ProductCard({
  product,
  slug,
  whatsApp,
  eager = false,
  paletteIndex = 0,
}: Props) {
  const addToBag = useStorefrontStore((s) => s.addToBag);
  const setBagOpen = useStorefrontStore((s) => s.setBagOpen);

  if (!product) return null;

  const palette = resolveGarmentCardPalette(product.color, paletteIndex);
  const mainImage = product.images[0]?.content ?? null;
  const secondaryImage = product.images[1]?.content ?? null;
  const productUrl = `/${slug}/product/${product.variantId}`;
  const displayName = product.product?.name || product.name;
  const categoryName = product.product?.category?.name;
  const colorLabel = product.color ? formatAttributeLabel(product.color) : null;
  const colorSwatch = product.color ? resolveColorHex(product.color) : null;
  const rawSize = product.size?.trim() ?? '';
  const sizeLabel = rawSize && rawSize.toUpperCase() !== 'N/A' ? rawSize : null;
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  const handleAddToBag = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;

    addToBag(slug, {
      variantId: product.variantId,
      productId: product.productId,
      name: displayName,
      sku: product.sku,
      color: colorLabel ?? product.color,
      size: product.size,
      price: product.price,
      stock: product.stock,
      image: mainImage,
    });
    setBagOpen(true);
  };

  const handleWhatsAppBuy = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!whatsApp) return;

    const message = encodeURIComponent(
      `Hola! Me interesa:\n*${displayName}*\n${colorLabel ? `Color: ${colorLabel}` : ''}${sizeLabel ? ` · Talla ${sizeLabel}` : ''}\nPrecio: ${formatCurrency(product.price)}`
    );
    window.open(`https://wa.me/57${whatsApp}?text=${message}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <article
      style={{ backgroundColor: palette.top, color: palette.text }}
      className="group relative flex h-[31rem] flex-col overflow-hidden rounded-3xl p-6 shadow-[0_14px_38px_rgba(9,9,11,0.08)] transition-shadow duration-300 hover:shadow-[0_20px_50px_rgba(9,9,11,0.12)] sm:h-[34rem] sm:p-8 md:h-[36rem] lg:h-[38rem] md:rounded-4xl"
    >
      <div
        aria-hidden="true"
        style={{ backgroundColor: palette.bottom }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[36%]"
      />

      <Link
        href={productUrl}
        aria-label={`Ver ${displayName} — ${formatCurrency(product.price)}`}
        className="absolute inset-0 z-10 rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 md:rounded-4xl"
      />

      {/* 1. Prioridad superior: Categoría, Nombre y Precio con alto peso visual */}
      <header className="pointer-events-none relative z-10">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-bold uppercase tracking-[0.14em] text-primary/75">
            {categoryName || 'Prenda'}
          </span>

          {isOutOfStock ? (
            <span className="shrink-0 rounded-full bg-primary px-3 py-1 text-xs font-bold text-background">
              Agotado
            </span>
          ) : isLowStock ? (
            <span className="shrink-0 rounded-full border border-primary/15 bg-background/90 px-3 py-1 text-xs font-bold text-primary backdrop-blur-xs">
              Últimas unidades
            </span>
          ) : null}
        </div>

        <h3 className="mt-2 line-clamp-1 text-2xl font-bold leading-[1.06] tracking-[-0.035em] text-primary sm:text-3xl">
          {displayName}
        </h3>

        <p className="mt-1.5 text-xl font-extrabold tracking-tight text-primary sm:text-2xl">
          {formatCurrency(product.price)}
        </p>
      </header>

      {/* 2. Protagonismo visual de la prenda sin recorte */}
      <div className="pointer-events-none relative z-10 my-5 min-h-0 flex-1 px-2 sm:my-6 sm:px-4">
        {mainImage ? (
          <div className="relative h-full w-full overflow-hidden rounded-2xl">
            <Image
              src={mainImage}
              alt={displayName}
              fill
              loading={eager ? 'eager' : undefined}
              sizes="(max-width: 767px) 88vw, 480px"
              className={`object-contain object-center drop-shadow-[0_18px_32px_rgba(9,9,11,0.16)] transition-all duration-500 ${
                secondaryImage
                  ? 'group-hover:opacity-0 group-hover:scale-[1.04]'
                  : 'group-hover:scale-[1.04]'
              }`}
            />
            {secondaryImage && (
              <Image
                src={secondaryImage}
                alt=""
                fill
                sizes="(max-width: 767px) 88vw, 480px"
                className="object-contain object-center opacity-0 drop-shadow-[0_18px_32px_rgba(9,9,11,0.16)] transition-all duration-500 group-hover:scale-[1.04] group-hover:opacity-100"
              />
            )}
          </div>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-primary/35">
            <PackageIcon size={44} weight="light" aria-hidden="true" />
            <span className="text-sm font-semibold">Sin imagen</span>
          </div>
        )}
      </div>

      {/* 3. Pie legible con color, talla y acciones rápidas */}
      <footer className="relative z-20 flex items-center justify-between gap-3">
        <div className="pointer-events-none flex min-w-0 items-center gap-2 text-sm font-semibold text-primary/85 sm:text-base">
          {colorSwatch && (
            <span
              className="size-3 shrink-0 rounded-full border border-primary/25 shadow-2xs"
              style={{ backgroundColor: colorSwatch }}
              aria-hidden="true"
            />
          )}
          <span className="truncate">
            {colorLabel}
            {colorLabel && sizeLabel ? ' · ' : ''}
            {sizeLabel ? `Talla ${sizeLabel}` : ''}
          </span>
        </div>

        {!isOutOfStock && (
          <div className="flex shrink-0 items-center gap-2">
            {whatsApp && (
              <button
                type="button"
                onClick={handleWhatsAppBuy}
                aria-label={`Pedir ${displayName} por WhatsApp`}
                title="Pedir por WhatsApp"
                className="inline-flex size-10 items-center justify-center rounded-full border border-primary/10 bg-background/95 text-primary shadow-sm backdrop-blur-xs transition-all duration-200 hover:bg-primary hover:text-background md:translate-y-1 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 cursor-pointer"
              >
                <WhatsappLogoIcon size={18} weight="fill" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={handleAddToBag}
              aria-label={`Agregar ${displayName} a la bolsa`}
              title="Agregar a la bolsa"
              className="inline-flex size-10 items-center justify-center rounded-full border border-primary/10 bg-background/95 text-primary shadow-sm backdrop-blur-xs transition-colors duration-200 hover:bg-primary hover:text-background cursor-pointer"
            >
              <PlusIcon size={18} weight="bold" aria-hidden="true" />
            </button>
          </div>
        )}
      </footer>
    </article>
  );
}
