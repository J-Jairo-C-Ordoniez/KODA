import { ChartPieSliceIcon, WarningCircleIcon } from '@phosphor-icons/react';
import { formatCurrency, formatPercentage } from '@/lib/formatters';
import { ProfitPeriod } from '@/features/dashboard/business/api/dashboard.api';

interface ProfitMarginCardProps {
  profitData: ProfitPeriod;
  periodLabel: string;
  paymentBreakdown: {
    cashRevenue: number;
    transferRevenue: number;
    debtRevenue: number;
  };
}

export default function ProfitMarginCard({
  profitData,
  periodLabel,
  paymentBreakdown,
}: ProfitMarginCardProps) {
  const {
    totalRevenue,
    knownRevenue,
    unknownRevenue,
    uncostedRevenuePercent,
    totalCost,
    totalDiscounts,
    totalProfit,
    margin,
    itemsWithoutCost,
    isPartial,
  } = profitData;

  const isLoss = totalProfit < 0;
  const baseRevenue = knownRevenue > 0 ? knownRevenue : 0;
  const costPercentage = baseRevenue > 0 ? Math.min(100, (totalCost / baseRevenue) * 100) : 0;
  const profitPercentage = baseRevenue > 0 ? Math.max(0, (totalProfit / baseRevenue) * 100) : 0;
  const accentColor = isLoss
    ? 'text-red-600'
    : isPartial
      ? 'text-amber-600'
      : 'text-emerald-600';

  return (
    <section
      className="flex flex-col gap-7 rounded-3xl border border-primary/[0.06] bg-background p-6 shadow-[0_14px_38px_rgba(9,9,11,0.06)] transition-shadow duration-200 hover:shadow-[0_18px_46px_rgba(9,9,11,0.09)]"
      aria-labelledby="margin-title"
    >
      {/* Header */}
      <header className="flex items-start gap-3">
        <ChartPieSliceIcon
          size={28}
          weight="regular"
          aria-hidden="true"
          className={`mt-0.5 shrink-0 ${accentColor}`}
        />

        <div>
          <h3
            id="margin-title"
            className={`text-base font-semibold leading-snug tracking-[-0.02em] sm:text-lg ${accentColor}`}
          >
            De cada venta, qué te quedó.
          </h3>
          <p className="mt-0.5 text-xs font-medium text-foreground/55 sm:text-sm">
            Costo de tus prendas frente a tu ganancia ({periodLabel}).
          </p>
        </div>
      </header>

      {/* Main breakdown: Cost vs Profit */}
      <div className="space-y-4">
        <div className="relative flex h-2.5 w-full overflow-hidden rounded-full bg-primary/7">
          <div
            className={`${isLoss ? 'bg-red-300' : 'bg-primary/20'} h-full transition-all duration-700 ease-out`}
            style={{ width: `${costPercentage}%` }}
            title={`Costo de prendas: ${formatPercentage(Number(costPercentage.toFixed(1)))}`}
          />
          <div
            className="h-full bg-emerald-500 transition-all duration-700 ease-out"
            style={{ width: `${profitPercentage}%` }}
            title={`Ganancia estimada: ${formatPercentage(margin)}`}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 @sm:grid-cols-2">
          <div>
            <p className="flex items-center gap-2 text-sm text-foreground/60">
              <span
                className={`size-2 rounded-full ${isLoss ? 'bg-red-400' : 'bg-primary/25'}`}
                aria-hidden="true"
              />
              Costo de prendas
            </p>
            <p className="mt-1.5 text-xl font-semibold leading-none tracking-tight text-primary tabular-nums sm:text-2xl">
              {formatCurrency(totalCost)}
            </p>
          </div>

          <div>
            <p className="flex items-center gap-2 text-sm text-foreground/60">
              <span
                className={`size-2 rounded-full ${isLoss ? 'bg-red-500' : 'bg-emerald-500'}`}
                aria-hidden="true"
              />
              {isLoss ? 'Pérdida est.' : 'Ganancia est.'}
            </p>
            <p
              className={`mt-1.5 text-xl font-semibold leading-none tracking-tight tabular-nums sm:text-2xl ${
                isLoss ? 'text-red-600' : 'text-emerald-600'
              }`}
            >
              {formatCurrency(totalProfit)}
            </p>
          </div>
        </div>
      </div>

      {/* Clean inline notice when costs are missing */}
      {isPartial && (
        <div className="flex items-start gap-2.5 border-t border-primary/8 pt-5">
          <WarningCircleIcon
            size={18}
            weight="regular"
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-amber-600"
          />
          <p className="text-sm leading-relaxed text-foreground/65">
            <span className="font-semibold text-amber-600">
              {formatPercentage(uncostedRevenuePercent)} de tus ventas
            </span>{' '}
            ({formatCurrency(unknownRevenue)}, {itemsWithoutCost}{' '}
            {itemsWithoutCost === 1 ? 'prenda' : 'prendas'}) aún no tiene costo cargado y no entra
            en la ganancia.
          </p>
        </div>
      )}

      {/* Clean payment breakdown */}
      <div className="space-y-4 border-t border-primary/8 pt-5">
        <p className="text-xs font-medium uppercase tracking-wider text-foreground/45">
          Cómo te pagaron
        </p>

        <div className="grid grid-cols-1 gap-4 @md:grid-cols-3">
          <div>
            <p className="text-sm text-foreground/60">Efectivo</p>
            <p className="mt-1 text-base font-semibold tracking-tight text-primary tabular-nums sm:text-lg">
              {formatCurrency(paymentBreakdown.cashRevenue)}
            </p>
          </div>

          <div>
            <p className="text-sm text-foreground/60">Transferencia</p>
            <p className="mt-1 text-base font-semibold tracking-tight text-primary tabular-nums sm:text-lg">
              {formatCurrency(paymentBreakdown.transferRevenue)}
            </p>
          </div>

          <div>
            <p className="text-sm text-amber-600">Fiado</p>
            <p className="mt-1 text-base font-semibold tracking-tight text-amber-600 tabular-nums sm:text-lg">
              {formatCurrency(paymentBreakdown.debtRevenue)}
            </p>
          </div>
        </div>
      </div>

      {/* Footer total & optional discounts */}
      <footer className="space-y-2 border-t border-primary/8 pt-4">
        {totalDiscounts > 0 && (
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="text-foreground/55">Descuentos dados</span>
            <span className="font-medium text-foreground/75 tabular-nums">
              -{formatCurrency(totalDiscounts)}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-foreground/60">
            Total vendido ({periodLabel})
          </span>
          <span className="text-lg font-semibold leading-none tracking-tight text-primary tabular-nums sm:text-xl">
            {formatCurrency(totalRevenue)}
          </span>
        </div>
      </footer>
    </section>
  );
}
