import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import storefrontService from '@/backend/aggregation/storefront/services/storefront.service';
import About from '@/features/store/components/main/sections/about/About';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tenant = await storefrontService.getStorefrontProfile(slug);

  if (!tenant) {
    return { title: 'Información no disponible' };
  }

  return {
    title: tenant.businessName,
    description:
      tenant.description || `Información institucional y canales de atención de ${tenant.businessName}.`,
  };
}

export default async function AboutPage({ params }: Props) {
  const { slug } = await params;
  const tenant = await storefrontService.getStorefrontProfile(slug);

  if (!tenant) {
    redirect('/');
  }

  return <About tenant={tenant} slug={slug} />;
}
