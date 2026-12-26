'use client';

import { ChartLineUpIcon } from '@phosphor-icons/react';
import SalesChart from '@/features/dashboard/business/components/main/sections/summary/Main/ui/SalesChart';
import { TrendPoint } from '@/features/dashboard/business/api/dashboard.api';

interface SalesTrendCardProps {
  salesTrend?: TrendPoint[];
  trendDays: 7 | 30;
  onChangeDays: (days: 7 | 30) => void;
}

export default function SalesTrendCard({
  salesTrend,
  trendDays,
  onChangeDays,
}: SalesTrendCardProps) {
  const hasSales = Boolean(salesTrend && salesTrend.some((p) => p.revenue > 0));

  return (
    <article className="flex h-full flex-col justify-between gap-5 rounded-3xl border border-primary/[0.06] bg-background p-6 shadow-[0_14px_38px_rgba(9,9,11,0.06)] transition-shadow duration-200 hover:shadow-[0_18px_46px_rgba(9,9,11,0.09)]">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <ChartLineUpIcon
            size={28}
            weight="regular"
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-editorial-blue"
          />

          <div>
            <h2 className="text-base font-semibold leading-snug tracking-[-0.02em] text-editorial-blue sm:text-lg">
              Tendencia de ventas
            </h2>
            <p className="mt-0.5 text-xs font-medium text-foreground/55 sm:text-sm">
              Últimos {trendDays} días
            </p>
          </div>
        </div>

        <div
          className="inline-flex items-center gap-1 rounded-full bg-primary/7 p-1"
          role="group"
          aria-label="Rango de días"
        >
          {([7, 30] as const).map((days) => {
            const active = trendDays === days;
            return (
              <button
                key={days}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeDays(days)}
                className={`cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-normal leading-snug outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-accent sm:text-sm ${
                  active
                    ? 'bg-primary text-background shadow-sm'
                    : 'text-foreground/75 hover:bg-primary/8 hover:text-foreground'
                }`}
              >
                {days} días
              </button>
            );
          })}
        </div>
      </header>

      <div className="min-h-60 flex-1">
        {salesTrend && salesTrend.length > 0 && hasSales ? (
          <SalesChart data={salesTrend} />
        ) : (
          <div
            className="flex h-60 flex-col items-center justify-center gap-2 text-center"
            aria-label="Sin datos disponibles"
          >
            <ChartLineUpIcon
              size={32}
              weight="regular"
              className="text-primary/30"
              aria-hidden="true"
            />

            <p className="text-sm text-foreground/60">
              Aún no hay ventas registradas en los últimos {trendDays} días.
            </p>
          </div>
        )}
      </div>
    </article>
  );
}
