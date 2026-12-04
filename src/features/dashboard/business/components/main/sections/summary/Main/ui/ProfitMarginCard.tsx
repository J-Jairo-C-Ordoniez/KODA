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
            className="text-base sm:text-lg font-bold leading-tight text-primary"
          >
            Cómo se reparte lo vendido ({periodLabel})
          </h3>
          <p className="text-sm font-normal text-foreground/65">
            Cuánto cubre el costo de las prendas y cuánto te queda de ganancia
          </p>
        </header>

        <div className="relative h-2.5 w-full bg-primary/5 rounded-full overflow-hidden flex">
          <div
            className={`${isLoss ? 'bg-red-300' : 'bg-primary/20'} h-full transition-all duration-700 ease-out`}
            style={{ width: `${costPercentage}%` }}
            title={`Costo de mercancía: ${formatPercentage(Number(costPercentage.toFixed(1)))}`}
          />
          <div
            className="bg-emerald-500 h-full transition-all duration-700 ease-out"
            style={{ width: `${profitPercentage}%` }}
            title={`Ganancia estimada: ${formatPercentage(margin)}`}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${isLoss ? 'bg-red-400' : 'bg-primary/25'}`}
                aria-hidden="true"
              />
              <span className="text-sm font-medium text-foreground/65">
                Costo de prendas
              </span>
            </div>
            <span className="text-base font-bold text-primary tabular-nums">
              {formatCurrency(totalCost)}
            </span>
          </div>

          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${isLoss ? 'bg-red-500' : 'bg-emerald-500'}`}
                aria-hidden="true"
              />
              <span className="text-sm font-medium text-foreground/65">
                {isLoss ? 'Pérdida neta' : 'Ganancia estimada'}
              </span>
            </div>
            <span
              className={`text-base font-bold tabular-nums ${isLoss ? 'text-red-500' : 'text-emerald-600'}`}
            >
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
          <div className="grid grid-cols-3 gap-2 text-sm">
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

      <footer className="pt-3 border-t border-primary/10 flex items-center justify-between">
        <span className="text-sm font-medium text-foreground/60">
          Total vendido ({periodLabel})
        </span>
        <span className="text-base font-bold text-primary tabular-nums">
          {formatCurrency(totalRevenue)}
        </span>
      </footer>
    </section>
  );
}
