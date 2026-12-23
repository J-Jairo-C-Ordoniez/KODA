import storefrontService from '@/backend/aggregation/storefront/services/storefront.service';
import StoreLayoutChrome from '@/features/store/components/StoreLayoutChrome';

export const dynamic = 'force-dynamic';

interface Props {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}

export default async function StoreLayout({ children, params }: Props) {
  const { slug } = await params;
  const tenant = await storefrontService.getStorefrontProfile(slug);

  return (
    <StoreLayoutChrome slug={slug} initialTenant={tenant}>
      {children}
    </StoreLayoutChrome>
  );
}
