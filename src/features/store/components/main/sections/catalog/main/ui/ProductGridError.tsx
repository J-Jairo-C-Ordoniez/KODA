'use client';

import { ArrowClockwiseIcon, WarningIcon } from '@phosphor-icons/react';
import Button from '@/shared/components/Button';

interface Props {
  message?: string;
  onRetry?: () => void;
}

export default function ProductGridError({ message, onRetry }: Props) {
  return (
    <div className="mx-auto my-10 flex w-full max-w-lg flex-col items-center justify-center gap-5 rounded-3xl border border-primary/10 bg-primary/4 px-6 py-16 text-center">
      <span className="grid size-14 place-items-center rounded-full border border-red-500/20 bg-red-500/10 text-red-600">
        <WarningIcon size={24} weight="regular" />
      </span>

      <div className="space-y-2">
        <h3 className="text-xl font-semibold tracking-tight text-primary">
          Ocurrió un inconveniente
        </h3>
        <p className="mx-auto max-w-sm text-sm leading-relaxed text-foreground/70 sm:text-base">
          {message || 'No se pudo cargar el catálogo de la tienda.'}
        </p>
      </div>

      <Button
        onClick={() => (onRetry ? onRetry() : window.location.reload())}
        variant="dark"
        shape="pill"
        size="md"
        leftIcon={<ArrowClockwiseIcon size={16} weight="bold" />}
      >
        Reintentar
      </Button>
    </div>
  );
}
