'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeftIcon } from '@phosphor-icons/react';
import { useProductDetail } from '@/features/store/hooks/useProductDetail';
import type { StorefrontProfile } from '@/features/store/api/store.api';
import { formatAttributeLabel } from '@/features/store/utils/colorSwatch';
import { formatCurrency } from '@/lib/formatters';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import Button from '@/shared/components/Button';
import Loader from '@/shared/components/Loader';

import ProductActions from './ui/ProductActions';
import ProductGallery from './ui/ProductGallery';
import ProductHeaderInfo from './ui/ProductHeaderInfo';
import ProductVariantSelector from './ui/ProductVariantSelector';

interface Props {
  tenant: StorefrontProfile;
  slug: string;
  variantId: string;
}

export default function ProductDetailView({ tenant, slug, variantId }: Props) {
  const { data, selectedVariant, setSelectedVariant, isLoading, error } = useProductDetail(
    slug,
    variantId
  );
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const addToBag = useStorefrontStore((s) => s.addToBag);
  const setBagOpen = useStorefrontStore((s) => s.setBagOpen);

  if (isLoading) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label="Cargando prenda del catálogo"
        className="flex flex-col items-center justify-center py-40 gap-4"
      >
        <Loader />
      </div>
    );
  }

  if (error || !data || !selectedVariant) {
    return (
      <article
        aria-label="Producto no disponible"
        className="mx-auto flex max-w-lg flex-col items-center justify-center gap-5 px-6 py-32 text-center"
      >
        <header className="space-y-2">
          <h1 className="text-xl font-semibold tracking-tight text-primary">
            {error || 'Prenda no disponible'}
          </h1>
          <p className="text-sm leading-relaxed text-foreground/65">
            Es posible que esta prenda haya sido desactivada o ya no esté en el catálogo.
          </p>
        </header>
        <Button
          href={`/${slug}`}
          variant="dark"
          shape="pill"
          size="md"
          leftIcon={<ArrowLeftIcon size={15} weight="bold" aria-hidden="true" />}
        >
          Volver al catálogo
        </Button>
      </article>
    );
  }

  const parentProduct = data.product;
  const allVariants = parentProduct.variants.length > 0 ? parentProduct.variants : [selectedVariant];
  const images = selectedVariant.images;

  const handleAddToBag = () => {
    if (selectedVariant.stock <= 0) return;

    addToBag(slug, {
      variantId: selectedVariant.variantId,
      productId: parentProduct.productId,
      name: parentProduct.name,
      sku: selectedVariant.sku,
      color: formatAttributeLabel(selectedVariant.color),
      size: selectedVariant.size,
      price: selectedVariant.price,
      stock: selectedVariant.stock,
      image: images[0]?.content ?? null,
    });
    setBagOpen(true);
  };

  const handleWhatsAppOrder = () => {
    if (!tenant.whatsApp) return;

    const message = encodeURIComponent(
      `Hola! Quisiera pedir:\n\n*${parentProduct.name}*\n${
        selectedVariant.color ? `Color: ${formatAttributeLabel(selectedVariant.color)}` : ''
      }${selectedVariant.size ? ` · Talla ${selectedVariant.size}` : ''}\nSKU: #${selectedVariant.sku}\nPrecio: ${formatCurrency(selectedVariant.price)}`
    );

    window.open(`https://wa.me/57${tenant.whatsApp}?text=${message}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <article
      aria-label={`Detalle del producto ${parentProduct.name}`}
      className="mx-auto w-full max-w-7xl px-4 pb-24 pt-6 sm:px-8 sm:pt-8 lg:px-12"
    >
      <nav aria-label="Volver a catálogo" className="mb-6 sm:mb-8">
        <Link
          href={`/${slug}`}
          className="inline-flex items-center gap-2 rounded-full bg-primary/5 px-4 py-2 text-xs font-semibold text-primary/75 transition-colors hover:bg-primary/10 hover:text-primary sm:text-sm"
        >
          <ArrowLeftIcon size={15} weight="bold" aria-hidden="true" />
          <span>Volver al catálogo</span>
        </Link>
      </nav>

      <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-12 lg:gap-16">
        <section aria-label="Imágenes de la prenda" className="md:col-span-6 lg:col-span-7">
          <ProductGallery
            images={images}
            activeImageIndex={activeImageIndex}
            onSelectImage={setActiveImageIndex}
            productName={parentProduct.name}
          />
        </section>

        <section
          aria-label="Información y opciones de compra"
          className="flex flex-col gap-6 md:col-span-6 lg:col-span-5 md:sticky md:top-20"
        >
          <ProductHeaderInfo
            categoryName={parentProduct.category?.name}
            productName={parentProduct.name}
            price={selectedVariant.price}
            color={selectedVariant.color}
            size={selectedVariant.size}
            stock={selectedVariant.stock}
            description={parentProduct.description}
          />

          <ProductVariantSelector
            variants={allVariants}
            selectedVariant={selectedVariant}
            onSelectVariant={(v) => {
              setSelectedVariant(v);
              setActiveImageIndex(0);
            }}
          />

          <ProductActions
            whatsApp={tenant.whatsApp}
            stock={selectedVariant.stock}
            onAddToBag={handleAddToBag}
            onWhatsAppOrder={handleWhatsAppOrder}
          />
        </section>
      </div>
    </article>
  );
}
