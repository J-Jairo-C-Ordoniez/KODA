import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import storefrontService from '@/backend/aggregation/storefront/services/storefront.service';
import Header from '@/features/store/components/header/Header';
import Footer from '@/features/store/components/footer/Footer';

interface Props {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}

export default async function StoreLayout({ children, params }: Props) {
  const { slug } = await params;
  const tenant = await storefrontService.getStorefrontProfile(slug);

  if (!tenant) {
    redirect('/');
  }

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-x-clip bg-background font-sans text-foreground selection:bg-accent/25 selection:text-foreground">
      <Suspense fallback={<div className="h-[52px] border-b border-primary/10 bg-background/92" />}>
        <Header tenant={tenant} />
      </Suspense>
      <main className="flex-1 w-full">{children}</main>
      <Footer
        businessName={tenant.businessName}
        slug={slug}
        whatsApp={tenant.whatsApp}
      />
    </div>
  );
}
