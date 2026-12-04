'use client';

import { useState } from 'react';
import { WalletIcon, TrendUpIcon, PiggyBankIcon } from '@phosphor-icons/react';
import useTabStats from '@/features/dashboard/business/hooks/useTabStats';
import { FinancePeriod, FinanceStats } from '@/features/dashboard/business/api/dashboard.api';
import { formatCurrency, formatPercentage } from '@/lib/formatters';

import Loader from '@/shared/components/Loader';
import Error from '@/shared/components/Error';
import KPIs from '@/features/dashboard/business/components/main/sections/summary/Main/ui/KPIs';
import PendingCollectionsCard from '@/features/dashboard/business/components/main/sections/summary/Main/ui/PendingCollectionsCard';
import ProfitMarginCard from '@/features/dashboard/business/components/main/sections/summary/Main/ui/ProfitMarginCard';
import SummarySectionHeader from '@/features/dashboard/business/components/main/sections/summary/Main/ui/SummarySectionHeader';

interface FinancesProps {
  activeTab: string;
  onRefreshSidebar?: () => void;
}

const PERIOD_OPTIONS: Array<{ value: FinancePeriod; label: string }> = [
  { value: 'current_month', label: 'Este mes' },
  { value: 'last_30_days', label: 'Últimos 30 días' },
  { value: 'previous_month', label: 'Mes pasado' },
];

export default function Finances({ activeTab, onRefreshSidebar }: FinancesProps) {
  const [period, setPeriod] = useState<FinancePeriod>('current_month');
  const { data, isLoading, isRefreshing, error, refresh } = useTabStats<FinanceStats>(activeTab, {
    period,
  });

  const handleRefresh = () => {
    void refresh();
    onRefreshSidebar?.();
  };

  return (
    <section className="space-y-6 animate-in fade-in duration-500">
      <SummarySectionHeader
        title="Tu dinero y cuentas por cobrar"
        description="Revisa cuánto vendiste, qué ganancia te queda y quién tiene saldo pendiente."
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
        actions={
          <div
            className="inline-flex rounded-full border border-primary/10 bg-primary/[0.03] p-1"
            role="group"
            aria-label="Seleccionar período financiero"
          >
            {PERIOD_OPTIONS.map((option) => {
              const active = period === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setPeriod(option.value)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary text-background'
                      : 'text-primary/70 hover:text-primary'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        }
      />

      {isLoading && <Loader />}
      {error && <Error message={error} />}

      {data && (
        <>
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
            <KPIs
              title={`Ventas (${data.periodLabel})`}
              value={formatCurrency(data.salesMonth.totalRevenue)}
              icon={TrendUpIcon}
              badge={{
                text: `${data.salesMonth.totalOrders} ${data.salesMonth.totalOrders === 1 ? 'venta' : 'ventas'}`,
                className: 'text-emerald-700 bg-emerald-500/10',
              }}
              footer={
                <p className="text-sm font-medium leading-relaxed text-foreground/60">
                  Contado:{' '}
                  {formatCurrency(data.salesMonth.cashRevenue + data.salesMonth.transferRevenue)} ·
                  Fiado: {formatCurrency(data.salesMonth.debtRevenue)}
                </p>
              }
            />

            <KPIs
              title={`Ganancia estimada (${data.periodLabel})`}
              value={formatCurrency(data.profitMonth.totalProfit)}
              icon={PiggyBankIcon}
              iconClassName={data.profitMonth.totalProfit >= 0 ? 'text-emerald-600' : 'text-red-500'}
              valueClassName={data.profitMonth.totalProfit >= 0 ? 'text-primary' : 'text-red-500'}
              badge={{
                text: `${formatPercentage(data.profitMonth.margin)} ${data.profitMonth.totalProfit >= 0 ? 'margen' : 'pérdida'}`,
                className:
                  data.profitMonth.totalProfit >= 0
                    ? 'text-emerald-700 bg-emerald-500/10'
                    : 'text-red-600 bg-red-500/10',
              }}
              footer={
                <p className="text-sm font-medium leading-relaxed text-foreground/60">
                  {data.profitMonth.itemsWithoutCost > 0
                    ? `${data.profitMonth.itemsWithoutCost} prendas vendidas sin costo registrado`
                    : data.profitMonth.totalProfit >= 0
                      ? 'Lo que queda después de pagar el costo de tus prendas'
                      : 'Los costos registrados superaron los ingresos del período'}
                </p>
              }
            />

            <KPIs
              title="Dinero por cobrar"
              value={formatCurrency(data.debtCustomers.totalDebt)}
              icon={WalletIcon}
              iconClassName="text-amber-500"
              badge={{
                text: `${data.debtCustomers.totalCustomersWithDebt} ${data.debtCustomers.totalCustomersWithDebt === 1 ? 'cliente' : 'clientes'}`,
                className: 'text-primary/70 bg-primary/5',
              }}
              footer={
                <p className="text-sm font-medium leading-relaxed text-foreground/60">
                  Abonos cobrados ({data.periodLabel}):{' '}
                  {formatCurrency(data.paymentsCollected.totalRevenue)} (
                  {data.paymentsCollected.totalPayments})
                </p>
              }
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <PendingCollectionsCard debtors={data.topDebtors} />
            <ProfitMarginCard
              profitData={data.profitMonth}
              periodLabel={data.periodLabel}
              paymentBreakdown={{
                cashRevenue: data.salesMonth.cashRevenue,
                transferRevenue: data.salesMonth.transferRevenue,
                debtRevenue: data.salesMonth.debtRevenue,
              }}
            />
          </div>
        </>
      )}
    </section>
  );
}
