'use client';

import type { StorefrontProfile } from '@/features/store/api/store.api';
import AboutHero from './ui/AboutHero';
import AboutShippingInfo from './ui/AboutShippingInfo';
import AboutWhatsAppContact from './ui/AboutWhatsAppContact';

interface Props {
  tenant: StorefrontProfile;
  slug: string;
}

export default function AboutView({ tenant }: Props) {
  return (
    <article
      aria-label={`Información institucional sobre ${tenant.businessName}`}
      className="mx-auto w-full max-w-5xl px-4 py-12 pb-24 sm:px-8 sm:py-16 lg:px-12"
    >
      <div className="space-y-10 sm:space-y-12">
        <AboutHero
          businessName={tenant.businessName}
          type={tenant.type}
          description={tenant.description}
          logo={tenant.logo}
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
          {tenant.whatsApp && (
            <AboutWhatsAppContact
              whatsApp={tenant.whatsApp}
              businessName={tenant.businessName}
            />
          )}

          <AboutShippingInfo />
        </div>
      </div>
    </article>
  );
}
