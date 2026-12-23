import { Metadata } from 'next';
import { NotFoundError } from '@/backend/utils/appError';
import storefrontService from '@/backend/aggregation/storefront/services/storefront.service';
import { StoreProduct } from '@/features/store/components/Store';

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
  } catch (error) {
    if (error instanceof NotFoundError) {
      return { title: 'Producto no encontrado' };
    }
    console.error('[ProductPage.generateMetadata] Error cargando detalle de producto:', error);
    throw error;
  }
}

export default async function ProductPage({ params }: Props) {
  const { slug, id } = await params;

  let initialData: Awaited<
    ReturnType<typeof storefrontService.getStorefrontVariantDetail>
  > | null = null;

  try {
    initialData = await storefrontService.getStorefrontVariantDetail(slug, id);
  } catch (error) {
    if (!(error instanceof NotFoundError)) {
      throw error;
    }
  }

  return <StoreProduct slug={slug} variantId={id} initialData={initialData} />;
}
