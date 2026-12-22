import { Metadata } from 'next';
import storefrontService from '@/backend/aggregation/storefront/services/storefront.service';
import { StoreCatalog } from '@/features/store/components/Store';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tenant = await storefrontService.getStorefrontProfile(slug);

  if (!tenant) {
    return { title: 'Tienda no disponible' };
  }

  return {
    title: tenant.businessName,
    description: tenant.description || `Explora las prendas de ${tenant.businessName}.`,
  };
}

export default async function StorePage({ params }: Props) {
  const { slug } = await params;

  return <StoreCatalog slug={slug} />;
}
