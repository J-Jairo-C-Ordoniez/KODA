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

  return (
    <section
      className="rounded-3xl md:rounded-4xl border border-primary/10 bg-background/80 shadow-sm p-4 sm:p-6 flex flex-col justify-between gap-4"
      aria-labelledby="margin-title"
    >
      <div className="flex flex-col gap-4">
        <header className="flex flex-col gap-1">
          <h3
            id="margin-title"
            className="text-base sm:text-md font-bold leading-relaxed text-foreground/75"
          >
            Estructura de Márgenes ({periodLabel})
          </h3>
          <p className="text-sm font-medium leading-relaxed text-foreground/50">
            Costos históricos vs. ventas con costo registrado
          </p>
        </header>

        <div className="relative h-2 w-full bg-primary/5 rounded-full overflow-hidden flex">
          <div
            className={`${isLoss ? 'bg-red-300' : 'bg-primary/15'} h-full transition-all duration-700 ease-out`}
            style={{ width: `${costPercentage}%` }}
            title={`Costos históricos: ${formatPercentage(Number(costPercentage.toFixed(1)))}`}
          />
          <div
            className="bg-emerald-400 h-full transition-all duration-700 ease-out"
            style={{ width: `${profitPercentage}%` }}
            title={`Utilidad bruta estimada: ${formatPercentage(margin)}`}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isLoss ? 'bg-red-400' : 'bg-primary/20'}`} aria-hidden="true" />
              <span className="text-sm font-medium leading-relaxed text-foreground/60">
                Costos históricos
              </span>
            </div>
            <span className="text-base font-bold leading-relaxed text-foreground/75 tabular-nums">
              {formatCurrency(totalCost)}
            </span>
          </div>

          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isLoss ? 'bg-red-500' : 'bg-emerald-400'}`} aria-hidden="true" />
              <span className="text-sm font-medium leading-relaxed text-foreground/60">
                {isLoss ? 'Pérdida bruta est.' : 'Utilidad bruta est.'}
              </span>
            </div>
            <span className={`text-base font-bold leading-relaxed tabular-nums ${isLoss ? 'text-red-500' : 'text-emerald-500'}`}>
              {formatCurrency(totalProfit)}
            </span>
          </div>
        </div>

        {isPartial && (
          <p className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200/80 rounded-2xl px-3 py-2">
            Estimación parcial: {formatPercentage(uncostedRevenuePercent)} de tus ventas ({formatCurrency(unknownRevenue)}, {itemsWithoutCost} {itemsWithoutCost === 1 ? 'unidad' : 'unidades'}) no tiene costo histórico registrado y se excluye del cálculo de utilidad bruta.
          </p>
        )}

        {totalDiscounts > 0 && (
          <div className="flex items-center justify-between rounded-2xl bg-primary/[0.03] px-3 py-2 text-xs">
            <span className="font-medium text-foreground/60">Descuentos otorgados en el período</span>
            <span className="font-bold text-primary tabular-nums">
              -{formatCurrency(totalDiscounts)}
            </span>
          </div>
        )}

        <div className="pt-3 border-t border-primary/10 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-foreground/50">
            Ventas según cómo pagaron
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
            <div className="rounded-2xl bg-primary/[0.03] px-3 py-2">
              <p className="text-xs text-foreground/60">Efectivo</p>
              <p className="font-bold text-primary tabular-nums">
                {formatCurrency(paymentBreakdown.cashRevenue)}
              </p>
            </div>
            <div className="rounded-2xl bg-primary/[0.03] px-3 py-2">
              <p className="text-xs text-foreground/60">Transferencia</p>
              <p className="font-bold text-primary tabular-nums">
                {formatCurrency(paymentBreakdown.transferRevenue)}
              </p>
            </div>
            <div className="rounded-2xl bg-amber-500/10 px-3 py-2">
              <p className="text-xs text-amber-700">Fiado</p>
              <p className="font-bold text-amber-700 tabular-nums">
                {formatCurrency(paymentBreakdown.debtRevenue)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <footer className="mt-2 pt-2 border-t border-primary/10 flex items-center justify-between">
        <span className="text-sm font-medium leading-relaxed text-foreground/50">
          Ingreso Total ({periodLabel})
        </span>
        <span className="text-base font-bold leading-relaxed text-foreground/75 tabular-nums">
          {formatCurrency(totalRevenue)}
        </span>
      </footer>
    </section>
  );
}
