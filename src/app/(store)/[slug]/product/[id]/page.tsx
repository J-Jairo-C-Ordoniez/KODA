import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import storefrontService from '@/backend/aggregation/storefront/services/storefront.service';
import Product from '@/features/store/components/main/sections/product/Product';

interface Props {
  params: Promise<{ slug: string; id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, id } = await params;

  try {
    const variant = await storefrontService.getStorefrontVariantDetail(slug, id);
    return {
      title: variant.product.name || variant.name,
      description:
        variant.product.description || `Ver detalles de ${variant.name} en el catálogo.`,
    };
  } catch {
    return { title: 'Producto no encontrado' };
  }
}

export default async function ProductPage({ params }: Props) {
  const { slug, id } = await params;
  const tenant = await storefrontService.getStorefrontProfile(slug);

  if (!tenant) {
    redirect('/');
  }

  return <Product tenant={tenant} slug={slug} variantId={id} />;
}
