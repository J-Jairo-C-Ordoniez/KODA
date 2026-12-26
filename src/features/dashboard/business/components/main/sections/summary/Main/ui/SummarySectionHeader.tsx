'use client';

import type { ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';

interface SummarySectionHeaderProps {
  title: string;
  highlight?: string;
  highlightClassName?: string;
  actions?: ReactNode;
}

export default function SummarySectionHeader({
  title,
  highlight,
  highlightClassName = 'text-editorial-blue',
  actions,
}: SummarySectionHeaderProps) {
  return (
    <header className="flex flex-col gap-4 pt-2 pb-3 sm:pt-4 sm:pb-7 @3xl:flex-row @3xl:items-end @3xl:justify-between">
      <h2 className="text-3xl font-semibold leading-[1.06] tracking-[-0.035em] text-primary sm:text-4xl">
        {title}
        {highlight && (
          <>
            {' '}
            <span className={cn(highlightClassName)}>{highlight}</span>
          </>
        )}
      </h2>

      {actions && (
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {actions}
        </div>
      )}
    </header>
  );
}
