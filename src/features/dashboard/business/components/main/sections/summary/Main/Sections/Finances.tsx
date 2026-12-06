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

  const financeHighlightColor =
    data && data.profitMonth.totalProfit < 0 ? 'text-[#8B3A3A]' : 'text-emerald-600';

  return (
    <section className="space-y-10 sm:space-y-12 animate-in fade-in duration-500">
      <SummarySectionHeader
        title="Cuentas"
        highlight="claras."
        highlightClassName={financeHighlightColor}
        description="Tus ventas, tu ganancia y lo que falta por cobrar."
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
        <div className="space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 sm:gap-6">
            <KPIs
              tone="blue"
              title={`Ventas (${data.periodLabel})`}
              value={formatCurrency(data.salesMonth.totalRevenue)}
              icon={TrendUpIcon}
              badge={{
                text: `${data.salesMonth.totalOrders} ${data.salesMonth.totalOrders === 1 ? 'venta' : 'ventas'}`,
              }}
              footer={
                <p>
                  Contado{' '}
                  {formatCurrency(data.salesMonth.cashRevenue + data.salesMonth.transferRevenue)} ·
                  Fiado {formatCurrency(data.salesMonth.debtRevenue)}
                </p>
              }
            />

            <KPIs
              tone={data.profitMonth.totalProfit >= 0 ? 'emerald' : 'crimson'}
              title={`Ganancia (${data.periodLabel})`}
              value={formatCurrency(data.profitMonth.totalProfit)}
              icon={PiggyBankIcon}
              valueClassName={data.profitMonth.totalProfit >= 0 ? 'text-primary' : 'text-[#8B3A3A]'}
              badge={{
                text: `${formatPercentage(data.profitMonth.margin)} ${data.profitMonth.totalProfit >= 0 ? 'margen' : 'pérdida'}`,
              }}
              footer={
                <p>
                  {data.profitMonth.itemsWithoutCost > 0
                    ? `${data.profitMonth.itemsWithoutCost} prendas sin costo`
                    : data.profitMonth.totalProfit >= 0
                      ? 'Libre después de costos.'
                      : 'Los costos superaron los ingresos.'}
                </p>
              }
            />

            <KPIs
              tone={data.debtCustomers.totalDebt > 0 ? 'amber' : 'emerald'}
              title="Por cobrar"
              value={formatCurrency(data.debtCustomers.totalDebt)}
              icon={WalletIcon}
              badge={{
                text: `${data.debtCustomers.totalCustomersWithDebt} ${data.debtCustomers.totalCustomersWithDebt === 1 ? 'cliente' : 'clientes'}`,
              }}
              footer={
                <p>
                  Cobrado: {formatCurrency(data.paymentsCollected.totalRevenue)} (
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
        </div>
      )}
    </section>
  );
}
