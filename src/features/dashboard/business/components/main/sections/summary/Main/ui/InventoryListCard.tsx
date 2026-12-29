import { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowUpRightIcon } from '@phosphor-icons/react';
import { cn } from '@/shared/utils/cn';

export interface InventoryListItem {
  id: string;
  title: string;
  subtitle: string;
  badgeText: string;
  badgeStyles: string;
}

interface InventoryListCardProps {
  title: string;
  description?: string;
  titleClassName?: string;
  badge?: {
    text: string;
    className?: string;
  };
  icon: ReactNode;
  items: InventoryListItem[];
  emptyMessage?: string;
  actionLink?: {
    href: string;
    label: string;
  };
}

export function InventoryListCard({
  title,
  description,
  titleClassName = 'text-primary',
  badge,
  icon,
  items,
  emptyMessage = 'No hay datos disponibles.',
  actionLink,
}: InventoryListCardProps) {
  return (
    <article className="flex flex-col justify-between gap-6 rounded-3xl border border-primary/[0.06] bg-background p-6 shadow-[0_14px_38px_rgba(9,9,11,0.06)] transition-shadow duration-200 hover:shadow-[0_18px_46px_rgba(9,9,11,0.09)]">
      <div>
        <header className="mb-6 flex items-start gap-3">
          <span className="mt-0.5 shrink-0">{icon}</span>
          <div className="min-w-0 flex-1">
            <h3
              className={cn(
                'text-base font-semibold leading-snug tracking-[-0.02em] sm:text-lg',
                titleClassName
              )}
            >
              {title}
            </h3>
            {description && (
              <p className="mt-0.5 text-xs font-medium text-foreground/55 sm:text-sm">
                {description}
              </p>
            )}
          </div>
        </header>

        {items.length === 0 ? (
          <div className="flex min-h-32 items-center justify-center py-6 text-center">
            <p className="text-sm text-foreground/60">{emptyMessage}</p>
          </div>
        ) : (
          <ul className="flex flex-col divide-y divide-primary/8">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-1.5 py-3.5 first:pt-0 last:pb-0 @sm:flex-row @sm:items-center @sm:justify-between @sm:gap-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold capitalize text-primary sm:text-base">
                    {item.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-foreground/60 sm:text-sm">
                    {item.subtitle}
                  </p>
                </div>
                <span className={cn('shrink-0 text-sm font-semibold tabular-nums', item.badgeStyles)}>
                  {item.badgeText}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {(badge?.text || actionLink) && (
        <footer className="flex items-center justify-between gap-3 border-t border-primary/8 pt-3.5">
          <div className="min-w-0">
            {badge?.text && (
              <span
                className={cn(
                  'text-xs font-medium leading-snug tabular-nums sm:text-sm',
                  badge.className || 'text-foreground/55'
                )}
              >
                {badge.text}
              </span>
            )}
          </div>

          {actionLink && (
            <Link
              href={actionLink.href}
              aria-label={actionLink.label}
              title={actionLink.label}
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/7 text-primary/75 transition-colors hover:bg-primary/12 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <ArrowUpRightIcon size={15} weight="bold" aria-hidden="true" />
            </Link>
          )}
        </footer>
      )}
    </article>
  );
}
