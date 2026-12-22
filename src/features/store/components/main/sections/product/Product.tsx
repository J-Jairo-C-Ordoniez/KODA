'use client';

import { useState } from 'react';
import { useProductDetail } from '@/features/store/hooks/useProductDetail';
import type {
  StorefrontProfile,
  StoreVariantDetail,
} from '@/features/store/api/store.api';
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
  initialData?: StoreVariantDetail | null;
}

export default function ProductDetailView({
  tenant,
  slug,
  variantId,
  initialData,
}: Props) {
  const { data, selectedVariant, setSelectedVariant, isLoading, error } = useProductDetail(
    slug,
    variantId,
    initialData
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
        className="mx-auto flex min-h-[68svh] w-full max-w-3xl flex-col items-center justify-center px-6 py-24 text-center sm:px-8"
      >
        <header className="space-y-4 sm:space-y-5">
          <h1 className="text-[clamp(2.25rem,5vw,3.75rem)] font-medium leading-[1.02] tracking-tight text-primary">
            {error || 'Prenda no disponible.'}
          </h1>
          <p className="mx-auto max-w-lg text-lg font-normal leading-relaxed text-pretty text-foreground/75 sm:text-xl">
            Es posible que esta prenda haya sido desactivada o ya no esté en el catálogo.
          </p>
        </header>

        <div className="mt-8 sm:mt-10">
          <Button
            href={`/${slug}`}
            variant="dark"
            shape="pill"
            size="lg"
          >
            Volver al catálogo
          </Button>
        </div>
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

    const details = [
      selectedVariant.color ? `Color: ${formatAttributeLabel(selectedVariant.color)}` : null,
      selectedVariant.size?.trim() && selectedVariant.size.trim().toUpperCase() !== 'N/A'
        ? `Talla: ${selectedVariant.size.trim().toUpperCase()}`
        : null,
    ]
      .filter(Boolean)
      .join(' · ');

    const message = encodeURIComponent(
      `Hola! Quisiera pedir:\n\n*${parentProduct.name}*${details ? `\n${details}` : ''}\nSKU: #${selectedVariant.sku}\nPrecio estimado: ${formatCurrency(selectedVariant.price)}\n\nPor favor, confírmame disponibilidad y precio final.`
    );

    window.open(`https://wa.me/57${tenant.whatsApp}?text=${message}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <article
      aria-label={`Detalle del producto ${parentProduct.name}`}
      className="w-full pb-24"
    >
      <ProductHeaderInfo
        productName={parentProduct.name}
        price={selectedVariant.price}
      />

      <div className="mx-auto grid w-full max-w-[96rem] grid-cols-1 items-start gap-10 px-4 pt-6 sm:px-8 sm:pt-10 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-12 lg:px-14 xl:grid-cols-[minmax(0,1fr)_22.5rem] xl:gap-16">
        <section
          aria-label="Imágenes de la prenda"
          className="lg:sticky lg:top-[132px]"
        >
          <ProductGallery
            images={images}
            activeImageIndex={activeImageIndex}
            onSelectImage={setActiveImageIndex}
            productName={parentProduct.name}
          />
        </section>

        <section
          aria-label="Opciones de compra"
          className="flex flex-col gap-8"
        >
          <ProductVariantSelector
            variants={allVariants}
            selectedVariant={selectedVariant}
            categoryName={parentProduct.category?.name}
            description={parentProduct.description}
            onSelectVariant={(v) => {
              setSelectedVariant(v);
              setActiveImageIndex(0);
            }}
          />

          <div className="border-t border-primary/10 pt-6">
            <ProductActions
              whatsApp={tenant.whatsApp}
              stock={selectedVariant.stock}
              onAddToBag={handleAddToBag}
              onWhatsAppOrder={handleWhatsAppOrder}
            />
          </div>
        </section>
      </div>
    </article>
  );
}
