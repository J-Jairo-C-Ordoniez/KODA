'use client';

import { ReactNode } from 'react';
import { ArrowClockwiseIcon } from '@phosphor-icons/react';

interface SummarySectionHeaderProps {
  title: string;
  description: string;
  isRefreshing?: boolean;
  onRefresh?: () => void;
  actions?: ReactNode;
}

export default function SummarySectionHeader({
  title,
  description,
  isRefreshing = false,
  onRefresh,
  actions,
}: SummarySectionHeaderProps) {
  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="space-y-1">
        <h2 className="text-2xl tracking-tight leading-tight font-bold text-primary">
          {title}
        </h2>
        <p className="text-base sm:text-lg font-normal leading-relaxed text-foreground/75">
          {description}
        </p>
      </div>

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
    </header>
  );
}
