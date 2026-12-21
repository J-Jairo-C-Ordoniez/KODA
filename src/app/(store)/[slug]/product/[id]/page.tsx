import { cache } from 'react';
import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import storefrontService from '@/backend/aggregation/storefront/services/storefront.service';
import type { StoreVariantDetail } from '@/backend/aggregation/storefront/types';
import Product from '@/features/store/components/main/sections/product/Product';

interface Props {
  params: Promise<{ slug: string; id: string }>;
}

const getCachedVariantDetail = cache(
  async (slug: string, id: string): Promise<StoreVariantDetail | null> => {
    try {
      return await storefrontService.getStorefrontVariantDetail(slug, id);
    } catch {
      return null;
    }
  }
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, id } = await params;
  const variant = await getCachedVariantDetail(slug, id);

  if (!variant) {
    return { title: 'Producto no encontrado' };
  }

  return {
    title: variant.product.name || variant.name,
    description:
      variant.product.description || `Ver detalles de ${variant.name} en el catálogo.`,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug, id } = await params;
  const [tenant, initialData] = await Promise.all([
    storefrontService.getStorefrontProfile(slug),
    getCachedVariantDetail(slug, id),
  ]);

  if (!tenant) {
    redirect('/');
  }

  return (
    <Product
      tenant={tenant}
      slug={slug}
      variantId={id}
      initialData={initialData}
    />
  );
}
