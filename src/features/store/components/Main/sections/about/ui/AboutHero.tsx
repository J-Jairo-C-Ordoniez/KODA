'use client';

import Image from 'next/image';
import { StorefrontIcon } from '@phosphor-icons/react';
import { formatAttributeLabel } from '@/features/store/utils/colorSwatch';

interface Props {
  businessName: string;
  type?: string;
  description?: string | null;
  logo?: string | null;
}

export default function AboutHero({ businessName, type, description, logo }: Props) {
  return (
    <header className="flex flex-col items-start gap-6 border-b border-primary/10 pb-10 md:flex-row md:items-center md:gap-8">
      {logo ? (
        <figure className="relative h-24 w-24 shrink-0 overflow-hidden rounded-3xl border border-primary/10 bg-primary/5 shadow-[0_14px_38px_rgba(9,9,11,0.08)] md:h-28 md:w-28 m-0">
          <Image
            src={logo}
            alt={`Logotipo oficial de ${businessName}`}
            fill
            sizes="112px"
            className="object-cover"
            priority
          />
        </figure>
      ) : (
        <div
          role="img"
          aria-label="Ícono de tienda"
          className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl border border-primary/10 bg-primary/5 text-primary/40"
        >
          <StorefrontIcon size={36} weight="light" aria-hidden="true" />
        </div>
      )}

      <div className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground/45">
          {type ? `Tienda de ${formatAttributeLabel(type)}` : 'Información oficial'}
        </p>
        <h1 className="text-3xl font-semibold leading-[1.05] tracking-[-0.03em] text-primary sm:text-5xl">
          {businessName}
        </h1>
        {description && (
          <p className="max-w-2xl text-base font-normal leading-relaxed text-foreground/75 sm:text-lg">
            {description}
          </p>
        )}
      </div>
    </header>
  );
}
