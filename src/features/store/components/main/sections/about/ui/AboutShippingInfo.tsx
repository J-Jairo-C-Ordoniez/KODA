'use client';

import { MapPinIcon } from '@phosphor-icons/react';

export default function AboutShippingInfo() {
  return (
    <section
      aria-labelledby="shipping-heading"
      className="flex flex-col justify-between space-y-4 rounded-3xl border border-primary/10 bg-primary/5 p-6 sm:p-8"
    >
      <div className="space-y-3">
        <div className="flex items-center gap-3 text-primary">
          <span className="grid size-10 place-items-center rounded-full bg-background border border-primary/10 text-primary">
            <MapPinIcon size={20} weight="regular" aria-hidden="true" />
          </span>
          <h2 id="shipping-heading" className="text-lg font-semibold tracking-tight text-primary">
            Ventas y despachos
          </h2>
        </div>

        <p className="text-sm font-normal leading-relaxed text-foreground/75 sm:text-base">
          Realizamos entregas locales y despachos garantizados con confirmación y seguimiento directamente a tu WhatsApp.
        </p>
      </div>
    </section>
  );
}
