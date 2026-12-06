'use client';

import type { ReactNode } from 'react';
import { ArrowClockwiseIcon } from '@phosphor-icons/react';
import { cn } from '@/shared/utils/cn';

interface SummarySectionHeaderProps {
  title: string;
  highlight?: string;
  highlightClassName?: string;
  titleSuffix?: string;
  description: string;
  isRefreshing?: boolean;
  onRefresh?: () => void;
  actions?: ReactNode;
}

export default function SummarySectionHeader({
  title,
  highlight,
  highlightClassName = 'text-[#4c83df]',
  titleSuffix,
  description,
  isRefreshing = false,
  onRefresh,
  actions,
}: SummarySectionHeaderProps) {
  return (
    <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-2xl">
        <h2 className="text-2xl font-semibold leading-[1.08] tracking-[-0.035em] text-primary sm:text-3xl">
          {title}
          {highlight && (
            <>
              {' '}
              <span className={cn(highlightClassName)}>{highlight}</span>
            </>
          )}
          {titleSuffix}
        </h2>
        <p className="mt-2 text-pretty text-lg font-normal leading-relaxed text-foreground/75 sm:text-xl md:text-2xl">
          {description}
        </p>
      </div>

      {(actions || onRefresh) && (
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {actions}

          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-2 rounded-full border border-primary/10 bg-background/80 px-3.5 py-2 text-sm font-medium text-primary/80 hover:bg-primary/5 hover:text-primary transition-colors cursor-pointer disabled:opacity-50"
              title="Actualizar datos"
            >
              <ArrowClockwiseIcon
                size={16}
                weight="bold"
                className={isRefreshing ? 'animate-spin' : ''}
                aria-hidden="true"
              />
              <span>{isRefreshing ? 'Actualizando...' : 'Actualizar'}</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
}
