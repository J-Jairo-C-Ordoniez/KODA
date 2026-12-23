'use client';

import { formatCurrency } from '@/lib/formatters';

interface Props {
  productName: string;
  price: number;
}

export default function ProductHeaderInfo({
  productName,
  price,
}: Props) {
  return (
    <header className="sticky top-[52px] z-30 w-full border-b border-primary/10 bg-background/92 backdrop-blur-xl">
      <div className="mx-auto flex h-14 w-full max-w-[96rem] items-center justify-end gap-4 px-4 sm:px-8 lg:px-14">
        <h1 className="truncate text-base font-medium leading-none tracking-tight text-primary sm:text-lg">
          {productName}
        </h1>
        <span className="h-4 w-px shrink-0 bg-primary/20" aria-hidden="true" />
        <p className="shrink-0 text-base font-medium leading-none tracking-tight text-primary tabular-nums sm:text-lg">
          {formatCurrency(price)}
        </p>
      </div>
    </header>
  );
}
