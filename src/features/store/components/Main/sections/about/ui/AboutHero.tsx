'use client';

import Image from 'next/image';
import Link from 'next/link';
import { StorefrontIcon } from '@phosphor-icons/react';

interface Props {
  slug: string;
  businessName: string;
  type?: string;
  description?: string | null;
  logo?: string | null;
  whatsApp?: string;
  memberSinceYear?: number | null;
}

export default function AboutHero({
  slug,
  businessName,
  description,
  logo,
  memberSinceYear,
}: Props) {
  const headline = memberSinceYear
    ? `Acompañándote desde ${memberSinceYear}.`
    : 'Acompañando tu estilo.';

  return (
    <section
      aria-labelledby="about-hero-title"
      className="mx-auto flex min-h-[calc(100svh-52px)] w-full max-w-7xl flex-col items-center justify-center px-4 py-8 text-center sm:px-6 sm:py-10 lg:px-12"
    >
      <header className="shrink-0">
        <hgroup className="flex flex-col items-center">
          <p
            data-about-hero-reveal
            className="text-2xl font-semibold leading-[1.08] tracking-[-0.035em] text-primary/80 sm:text-3xl"
          >
            {businessName}
          </p>
          <h1
            id="about-hero-title"
            data-about-hero-reveal
            className="mt-2 max-w-5xl text-[clamp(3.2rem,8vw,7.5rem)] font-medium leading-[0.92] tracking-tight text-primary"
          >
            {headline}
          </h1>
        </hgroup>
      </header>

      <div
        data-about-hero-reveal
        className="relative mt-8 h-[clamp(10rem,28svh,19rem)] w-full max-w-md sm:mt-10 sm:max-w-lg"
      >
        {logo ? (
          <Image
            src={logo}
            alt={`Logotipo oficial de ${businessName}`}
            fill
            sizes="(max-width: 640px) 80vw, 512px"
            className="object-contain object-center"
            priority
          />
        ) : (
          <div
            role="img"
            aria-label={`Ícono de ${businessName}`}
            className="mx-auto flex h-full w-full items-center justify-center text-primary/25"
          >
            <StorefrontIcon size={80} weight="light" aria-hidden="true" />
          </div>
        )}
      </div>

      <p
        data-about-hero-reveal
        className="mx-auto mt-6 max-w-xl text-lg font-normal leading-relaxed text-foreground/75 sm:mt-8 sm:text-xl md:text-2xl"
      >
        {description?.trim() ||
          'Encuentra nuestras colecciones, consulta disponibilidad en tiempo real y recibe atención directa por WhatsApp.'}
      </p>

      <Link
        href={`/${slug}`}
        data-about-hero-reveal
        className="mt-2 inline-flex items-center gap-1 text-lg font-normal leading-relaxed text-blue-600 transition-colors hover:text-blue-800 hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 sm:mt-3 sm:text-xl md:text-2xl"
      >
        Ver catálogo
        <span aria-hidden="true">›</span>
      </Link>
    </section>
  );
}
