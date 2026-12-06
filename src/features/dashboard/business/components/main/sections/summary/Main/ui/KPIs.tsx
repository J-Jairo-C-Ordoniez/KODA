import { ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';

export type KPITone = 'neutral' | 'emerald' | 'blue' | 'violet' | 'amber' | 'crimson';

export interface KPIBadge {
  text: string | number;
  className?: string;
}

export interface KPIsProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  tone?: KPITone;
  iconClassName?: string;
  valueClassName?: string;
  badge?: KPIBadge;
  footer?: ReactNode;
}

const TONE_STYLES: Record<KPITone, { card: string; iconWrap: string; badge: string }> = {
  neutral: {
    card: 'bg-primary/[0.04]',
    iconWrap: 'bg-background/85 text-primary',
    badge: 'text-primary/65',
  },
  emerald: {
    card: 'bg-[#ECF6F0]',
    iconWrap: 'bg-background/90 text-emerald-700',
    badge: 'text-emerald-800/80',
  },
  blue: {
    card: 'bg-[#EDF3FC]',
    iconWrap: 'bg-background/90 text-[#356AC3]',
    badge: 'text-[#356AC3]/85',
  },
  violet: {
    card: 'bg-[#F2EFFB]',
    iconWrap: 'bg-background/90 text-violet-700',
    badge: 'text-violet-800/80',
  },
  amber: {
    card: 'bg-[#FDF5E7]',
    iconWrap: 'bg-background/90 text-amber-700',
    badge: 'text-amber-800/85',
  },
  crimson: {
    card: 'bg-[#FBEEF1]',
    iconWrap: 'bg-background/90 text-[#8B3A3A]',
    badge: 'text-[#8B3A3A]/85',
  },
};

export default function KPIs({
  title,
  value,
  icon: Icon,
  tone = 'neutral',
  iconClassName,
  valueClassName = 'text-primary',
  badge,
  footer,
}: KPIsProps) {
  const styles = TONE_STYLES[tone];

  return (
    <article
      className={cn(
        'flex min-h-62 flex-col justify-between gap-6 rounded-3xl p-6 transition-transform duration-300 hover:-translate-y-0.5 sm:min-h-68 sm:p-8 md:rounded-4xl',
        styles.card
      )}
    >
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1.5">
          {badge && badge.text !== '' && (
            <p
              className={cn(
                'text-xs font-semibold uppercase tracking-[0.12em]',
                badge.className || styles.badge
              )}
            >
              {badge.text}
            </p>
          )}

          <h3 className="text-lg font-normal leading-relaxed text-foreground/75 sm:text-xl md:text-2xl">
            {title}
          </h3>
        </div>

        <div
          className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-full shadow-xs',
            styles.iconWrap,
            iconClassName
          )}
        >
          <Icon size={22} weight="fill" aria-hidden="true" />
        </div>
      </header>

      <div className="space-y-2.5">
        <p
          className={cn(
            'text-3xl font-semibold leading-[1.04] tracking-[-0.035em] tabular-nums sm:text-4xl md:text-[2.65rem]',
            valueClassName
          )}
        >
          {value}
        </p>

        {footer && (
          <div className="text-pretty text-lg font-normal leading-relaxed text-foreground/75 sm:text-xl md:text-2xl">
            {footer}
          </div>
        )}
      </div>
    </article>
  );
}
