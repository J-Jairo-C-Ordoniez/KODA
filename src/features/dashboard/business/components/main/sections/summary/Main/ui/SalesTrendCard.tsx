'use client';

import { ChartBarIcon } from '@phosphor-icons/react';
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
    <article className="h-full rounded-3xl md:rounded-4xl border border-primary/10 bg-background/80 shadow-sm p-4 sm:p-6 flex flex-col justify-between gap-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 flex items-center justify-center shrink-0">
            <ChartBarIcon size={24} weight="fill" aria-hidden="true" />
          </div>

          <hgroup>
            <h2 className="text-xl tracking-tight leading-tight font-bold">
              Tendencia de ventas
            </h2>
            <p className="text-base sm:text-md font-normal leading-relaxed text-foreground/75">
              Últimos {trendDays} días
            </p>
          </hgroup>
        </div>

        <div
          className="inline-flex rounded-full border border-primary/10 bg-primary/[0.03] p-1"
          role="group"
          aria-label="Rango de días"
        >
          {([7, 30] as const).map((days) => {
            const active = trendDays === days;
            return (
              <button
                key={days}
                type="button"
                onClick={() => onChangeDays(days)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary text-background'
                    : 'text-primary/70 hover:text-primary'
                }`}
              >
                {days} días
              </button>
            );
          })}
        </div>
      </header>

      <div className="min-h-60">
        {salesTrend && salesTrend.length > 0 && hasSales ? (
          <SalesChart data={salesTrend} />
        ) : (
          <div
            className="flex flex-col items-center justify-center h-60 space-y-2 text-primary"
            aria-label="Sin datos disponibles"
          >
            <ChartBarIcon
              size={32}
              weight="fill"
              className="text-primary/50"
              aria-hidden="true"
            />

            <p className="text-base sm:text-md font-normal leading-relaxed text-foreground/75">
              Aún no hay ventas registradas en los últimos {trendDays} días.
            </p>
          </div>
        )}
      </div>
    </article>
  );
}
