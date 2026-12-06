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
  const { totalRevenue, totalCost, totalProfit, margin, itemsWithoutCost } = profitData;
  const isLoss = totalProfit < 0;
  const costPercentage = totalRevenue > 0 ? Math.min(100, (totalCost / totalRevenue) * 100) : 0;
  const profitPercentage = totalRevenue > 0 ? Math.max(0, (totalProfit / totalRevenue) * 100) : 0;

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
            Relación entre costos e ingresos netos
          </p>
        </header>

        <div className="relative h-2 w-full bg-primary/5 rounded-full overflow-hidden flex">
          <div
            className={`${isLoss ? 'bg-red-300' : 'bg-primary/15'} h-full transition-all duration-700 ease-out`}
            style={{ width: `${costPercentage}%` }}
            title={`Costos: ${formatPercentage(Number(costPercentage.toFixed(1)))}`}
          />
          <div
            className="bg-emerald-400 h-full transition-all duration-700 ease-out"
            style={{ width: `${profitPercentage}%` }}
            title={`Utilidad: ${formatPercentage(margin)}`}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isLoss ? 'bg-red-400' : 'bg-primary/20'}`} aria-hidden="true" />
              <span className="text-sm font-medium leading-relaxed text-foreground/60">
                Costos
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
                {isLoss ? 'Pérdida neta' : 'Utilidad'}
              </span>
            </div>
            <span className={`text-base font-bold leading-relaxed tabular-nums ${isLoss ? 'text-red-500' : 'text-emerald-500'}`}>
              {formatCurrency(totalProfit)}
            </span>
          </div>
        </div>

        {itemsWithoutCost > 0 && (
          <p className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200/80 rounded-2xl px-3 py-2">
            Nota: {itemsWithoutCost} {itemsWithoutCost === 1 ? 'prenda vendida no tiene' : 'prendas vendidas no tienen'} costo de compra registrado, por lo que la ganancia real puede ser menor.
          </p>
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
