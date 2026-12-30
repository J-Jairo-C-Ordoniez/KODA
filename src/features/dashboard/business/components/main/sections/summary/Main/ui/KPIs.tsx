import { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowUpRightIcon } from '@phosphor-icons/react';
import { cn } from '@/shared/utils/cn';

export interface KPIBadge {
  text: string | number;
  className?: string;
}

export interface KPIsProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  accentColorClassName?: string;
  valueClassName?: string;
  badge?: KPIBadge;
  footer?: ReactNode;
  actionHref?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function KPIs({
  title,
  value,
  icon: Icon,
  accentColorClassName = 'text-editorial-blue',
  valueClassName = 'text-primary',
  badge,
  footer,
  actionHref,
  actionLabel,
  onAction,
}: KPIsProps) {
  const hasAction = Boolean(onAction || actionHref);

  return (
    <article className="group flex flex-col justify-between rounded-3xl border border-primary/[0.06] bg-background p-6 shadow-[0_14px_38px_rgba(9,9,11,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_46px_rgba(9,9,11,0.09)]">
      <div>
        <header className="flex items-start justify-between gap-3">
          <Icon
            size={32}
            weight="regular"
            aria-hidden="true"
            className={cn('shrink-0', accentColorClassName)}
          />

          {badge && badge.text !== '' && (
            <span
              className={cn(
                'text-right text-xs font-medium leading-snug sm:text-sm',
                badge.className || 'text-foreground/55'
              )}
            >
              {badge.text}
            </span>
          )}
        </header>

        <h3
          className={cn(
            'mt-4 text-base font-semibold leading-snug tracking-[-0.02em] sm:text-lg',
            accentColorClassName
          )}
        >
          {title}
        </h3>

        <p
          className={cn(
            'mt-1.5 text-3xl font-semibold leading-none tracking-tight tabular-nums sm:text-4xl',
            valueClassName
          )}
        >
          {value}
        </p>
      </div>

      {(footer || hasAction) && (
        <footer className="mt-5 flex items-end justify-between gap-3 border-t border-primary/8 pt-3.5">
          <div className="min-w-0 text-sm leading-relaxed text-foreground/60">
            {footer}
          </div>

          {onAction ? (
            <button
              type="button"
              onClick={onAction}
              aria-label={actionLabel || `Ver ${title}`}
              title={actionLabel || `Ver ${title}`}
              className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary/7 text-primary/75 transition-colors hover:bg-primary/12 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <ArrowUpRightIcon size={15} weight="bold" aria-hidden="true" />
            </button>
          ) : actionHref ? (
            <Link
              href={actionHref}
              aria-label={actionLabel || `Ver ${title}`}
              title={actionLabel || `Ver ${title}`}
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/7 text-primary/75 transition-colors hover:bg-primary/12 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <ArrowUpRightIcon size={15} weight="bold" aria-hidden="true" />
            </Link>
          ) : null}
        </footer>
      )}
    </article>
  );
}
