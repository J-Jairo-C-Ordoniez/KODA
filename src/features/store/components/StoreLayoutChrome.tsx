'use client';

import Header from '@/features/store/components/Header/Header';
import Footer from '@/features/store/components/Footer/Footer';
import { useStoreTenant } from '@/features/store/hooks/useStoreTenant';
import Error from '@/shared/components/Error';
import Loader from '@/shared/components/Loader';
import { StorefrontProvider } from '@/features/store/components/StorefrontContext';

interface Props {
  slug: string;
  children: React.ReactNode;
}

export default function StoreLayoutChrome({ slug, children }: Props) {
  const { tenant, isLoading, error } = useStoreTenant(slug);

  if (isLoading) {
    return (
      <div className="relative flex min-h-screen flex-col overflow-x-clip bg-background font-sans text-foreground">
        <div className="h-13 border-b border-primary/10 bg-background/90" />
        <main className="flex flex-1 items-center justify-center">
          <Loader />
        </main>
      </div>
    );
  }

  if (error || !tenant) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-2xl items-center px-4 py-24">
        <Error message={error || 'La tienda solicitada no existe o no está disponible.'} />
      </main>
    );
  }

  return (
    <StorefrontProvider tenant={tenant}>
      <div className="relative flex min-h-screen flex-col justify-between overflow-x-clip bg-background font-sans text-foreground selection:bg-accent/25 selection:text-foreground">
        <Header tenant={tenant} />
        <main className="flex-1 w-full">{children}</main>
        <Footer businessName={tenant.businessName} slug={slug} whatsApp={tenant.whatsApp} />
      </div>
    </StorefrontProvider>
  );
}
