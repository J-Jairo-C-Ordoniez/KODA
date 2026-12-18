import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import storefrontService from '@/backend/aggregation/storefront/services/storefront.service';
import Search from '@/features/store/components/main/sections/search/Search';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tenant = await storefrontService.getStorefrontProfile(slug);

  if (!tenant) {
    return { title: 'Búsqueda no disponible' };
  }

  return {
    title: `Buscar en ${tenant.businessName}`,
    description: `Busca productos y prendas en la tienda oficial de ${tenant.businessName}.`,
  };
}

export default async function SearchPage({ params }: Props) {
  const { slug } = await params;
  const tenant = await storefrontService.getStorefrontProfile(slug);

  if (!tenant) {
    redirect('/');
  }

  return <Search tenant={tenant} slug={slug} />;
}
