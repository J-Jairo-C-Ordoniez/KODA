'use client';

import Image from 'next/image';
import Link from 'next/link';
import { PackageIcon, ShoppingBagIcon, WhatsappLogoIcon } from '@phosphor-icons/react';
import type { StoreProductCardItem } from '@/features/store/api/store.api';
import { formatAttributeLabel } from '@/features/store/utils/colorSwatch';
import { resolveGarmentCardPalette } from '@/features/store/utils/fashionPalettes';
import { formatCurrency } from '@/lib/formatters';
import { useStorefrontStore } from '@/store/useStorefrontStore';

interface Props {
  product: StoreProductCardItem;
  slug: string;
  whatsApp?: string;
  eager?: boolean;
  paletteIndex?: number;
  hideCategory?: boolean;
}

export default function ProductCard({
  product,
  slug,
  whatsApp,
  eager = false,
  paletteIndex = 0,
  hideCategory = false,
}: Props) {
  const addToBag = useStorefrontStore((s) => s.addToBag);
  const setBagOpen = useStorefrontStore((s) => s.setBagOpen);

  if (!product) return null;

  const palette = resolveGarmentCardPalette(product.color, paletteIndex);
  const mainImage = product.images[0]?.content ?? null;
  const secondaryImage = product.images[1]?.content ?? null;
  const productUrl = `/${slug}/product/${product.variantId}`;
  const displayName = product.product?.name || product.name;
  const categoryName = hideCategory ? null : product.product?.category?.name;
  const colorLabel = product.color ? formatAttributeLabel(product.color) : '';
  const rawSize = product.size?.trim() ?? '';
  const sizeLabel = rawSize && rawSize.toUpperCase() !== 'N/A' ? rawSize.toUpperCase() : null;
  const isAvailable = product.stock > 0;
  const isLowStock = isAvailable && product.stock <= 2;

  const handleAddToBag = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAvailable) return;

    addToBag(slug, {
      variantId: product.variantId,
      productId: product.productId,
      name: displayName,
      sku: product.sku,
      color: colorLabel || product.color,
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

    const details = [
      colorLabel ? `Color: ${colorLabel}` : null,
      sizeLabel ? `Talla ${sizeLabel}` : null,
    ]
      .filter(Boolean)
      .join(' · ');

    const message = encodeURIComponent(
      `Hola! Me interesa:\n*${displayName}*${details ? `\n${details}` : ''}\nPrecio: ${formatCurrency(product.price)}`
    );
    window.open(`https://wa.me/57${whatsApp}?text=${message}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <article
      style={{ backgroundColor: palette.top }}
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

      {/* 1. Nombre · 2. Precio · 4. Disponibilidad · 6. Categoría — escala exacta del detalle de prenda */}
      <header className="pointer-events-none relative z-10">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-1 text-2xl font-medium leading-[1.08] tracking-tight text-primary sm:text-3xl">
            {displayName}
          </h3>

          {isLowStock && (
            <span className="shrink-0 rounded-full border border-primary/15 bg-background/90 px-3 py-1 text-xs font-medium text-primary backdrop-blur-xs">
              Últimas unidades
            </span>
          )}
        </div>

        <p className="mt-1.5 text-xl font-medium leading-tight tracking-tight text-primary/85 tabular-nums sm:text-2xl">
          {formatCurrency(product.price)}
        </p>

        {categoryName && (
          <p className="mt-0.5 truncate text-lg font-normal leading-relaxed text-foreground/75 sm:text-xl">
            {categoryName}
          </p>
        )}
      </header>

      {/* 3. Imagen protagonista sin distracciones */}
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
                  ? 'group-hover:scale-[1.04] group-hover:opacity-0'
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
            <span className="text-sm font-medium">Sin imagen</span>
          </div>
        )}
      </div>

      {/* 5. Talla (variante) · 7. Acciones (solo icono; hover en desktop, siempre visibles en móvil) */}
      <footer className="relative z-20 flex items-center justify-between gap-3">
        <div className="pointer-events-none min-w-0">
          {sizeLabel && (
            <span className="inline-flex items-center rounded-full border border-primary/12 bg-background/85 px-4 py-1.5 text-base font-medium leading-tight tracking-tight text-primary backdrop-blur-xs sm:text-lg">
              Talla {sizeLabel}
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2 transition-all duration-300 ease-out md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100">
          {whatsApp && (
            <button
              type="button"
              onClick={handleWhatsAppBuy}
              aria-label={`Pedir ${displayName} por WhatsApp`}
              title="Pedir por WhatsApp"
              className="inline-flex size-10 items-center justify-center rounded-full bg-background/95 text-primary shadow-[0_8px_24px_rgba(9,9,11,0.12)] backdrop-blur-xs transition-colors duration-200 hover:bg-primary hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
            >
              <WhatsappLogoIcon size={20} weight="regular" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={handleAddToBag}
            disabled={!isAvailable}
            aria-label={
              isAvailable ? `Añadir ${displayName} a la bolsa` : `${displayName} está agotada`
            }
            title={isAvailable ? 'Añadir a la bolsa' : 'Prenda agotada'}
            className="inline-flex size-10 items-center justify-center rounded-full bg-background/95 text-primary shadow-[0_8px_24px_rgba(9,9,11,0.12)] backdrop-blur-xs transition-colors duration-200 hover:bg-primary hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
          >
            <ShoppingBagIcon size={20} weight="regular" aria-hidden="true" />
          </button>
        </div>
      </footer>
    </article>
  );
}
