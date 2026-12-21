'use client';

import Button from '@/shared/components/Button';

interface Props {
  message?: string;
  onRetry?: () => void;
}

export default function ProductGridError({ message, onRetry }: Props) {
  return (
    <section
      aria-label="Error al cargar el catálogo"
      className="mx-auto flex w-full max-w-3xl flex-col items-center justify-center px-6 py-20 text-center sm:px-8 sm:py-28"
    >
      <header className="space-y-4 sm:space-y-5">
        <h3 className="text-[clamp(2rem,4.5vw,3.25rem)] font-medium leading-[1.04] tracking-tight text-primary">
          Ocurrió un inconveniente.
        </h3>
        <p className="mx-auto max-w-lg text-lg font-normal leading-relaxed text-pretty text-foreground/75 sm:text-xl">
          {message || 'No pudimos cargar el catálogo de la tienda en este momento.'}
        </p>
      </header>

      <div className="mt-8 sm:mt-10">
        <Button
          onClick={() => (onRetry ? onRetry() : window.location.reload())}
          variant="dark"
          shape="pill"
          size="lg"
        >
          Reintentar
        </Button>
      </div>
    </section>
  );
}
