'use client';

import type { StorefrontProfile } from '@/features/store/api/store.api';
import { useStoreInfo } from '@/features/store/hooks/useStoreInfo';
import Loader from '@/shared/components/Loader';
import AboutHero from './ui/AboutHero';
import AboutShippingInfo from './ui/AboutShippingInfo';
import AboutWhatsAppContact from './ui/AboutWhatsAppContact';

interface Props {
  tenant: StorefrontProfile;
  slug: string;
}

export default function AboutView({ tenant, slug }: Props) {
  const { info, isLoading } = useStoreInfo(slug);
  const resolved = info ?? tenant;

  if (isLoading && !resolved) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label="Cargando información de la tienda"
        className="flex flex-col items-center justify-center py-40 gap-4"
      >
        <Loader />
      </div>
    );
  }

  return (
    <article
      aria-label={`Información institucional sobre ${resolved.businessName}`}
      className="mx-auto w-full max-w-5xl px-4 py-12 pb-24 sm:px-8 sm:py-16 lg:px-12"
    >
      <div className="space-y-10 sm:space-y-12">
        <AboutHero
          businessName={resolved.businessName}
          type={resolved.type}
          description={resolved.description}
          logo={resolved.logo}
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
          {resolved.whatsApp && (
            <AboutWhatsAppContact
              whatsApp={resolved.whatsApp}
              businessName={resolved.businessName}
            />
          )}

          <AboutShippingInfo />
        </div>
      </div>
    </article>
  );
}
