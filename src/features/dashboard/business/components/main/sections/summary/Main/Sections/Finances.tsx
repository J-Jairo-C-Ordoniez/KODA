'use client';

import { useState } from 'react';
import {
  WalletIcon,
  TrendUpIcon,
  PiggyBankIcon,
  ArrowClockwiseIcon,
} from '@phosphor-icons/react';
import useTabStats from '@/features/dashboard/business/hooks/useTabStats';
import { FinancePeriod, FinanceStats } from '@/features/dashboard/business/api/dashboard.api';
import { formatCurrency, formatPercentage } from '@/lib/formatters';

import Loader from '@/shared/components/Loader';
import Error from '@/shared/components/Error';
import KPIs from '@/features/dashboard/business/components/main/sections/summary/Main/ui/KPIs';
import PendingCollectionsCard from '@/features/dashboard/business/components/main/sections/summary/Main/ui/PendingCollectionsCard';
import ProfitMarginCard from '@/features/dashboard/business/components/main/sections/summary/Main/ui/ProfitMarginCard';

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
    <section className="space-y-5 animate-in fade-in duration-500">
      <header className="flex flex-col gap-3 @3xl:flex-row @3xl:items-end @3xl:justify-between">
        <div>
          <h2 className="text-2xl tracking-tight leading-tight font-bold">
            Finanzas y Cuentas por Cobrar
          </h2>
          <p className="text-base sm:text-lg md:text-xl font-normal leading-relaxed text-foreground/75">
            Tus ventas, tu ganancia y lo que falta por cobrar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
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

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 rounded-full border border-primary/10 bg-background/80 px-3.5 py-2 text-sm font-medium text-primary/80 hover:bg-primary/5 hover:text-primary transition-colors cursor-pointer disabled:opacity-50"
            title="Actualizar datos"
          >
            <ArrowClockwiseIcon
              size={16}
              weight="bold"
              className={isRefreshing ? 'animate-spin' : ''}
              aria-hidden="true"
            />
            <span>{isRefreshing ? 'Actualizando...' : 'Actualizar'}</span>
          </button>
        </div>
      </header>

      {isLoading && <Loader />}
      {error && <Error message={error} />}

      {data && (
        <>
          <div className="grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-3 gap-4">
            <KPIs
              title={`Ventas (${data.periodLabel})`}
              value={formatCurrency(data.salesMonth.totalRevenue)}
              icon={TrendUpIcon}
              badge={{
                text: `${data.salesMonth.totalOrders} ${data.salesMonth.totalOrders === 1 ? 'venta' : 'ventas'}`,
                className: 'text-green-600',
              }}
              footer={
                <p className="text-sm font-medium leading-relaxed text-foreground/50">
                  Contado{' '}
                  {formatCurrency(data.salesMonth.cashRevenue + data.salesMonth.transferRevenue)} ·
                  Fiado {formatCurrency(data.salesMonth.debtRevenue)}
                </p>
              }
            />

            <KPIs
              title={`Utilidad bruta est. (${data.periodLabel})`}
              value={formatCurrency(data.profitMonth.totalProfit)}
              icon={PiggyBankIcon}
              iconClassName={data.profitMonth.totalProfit >= 0 ? 'text-green-600' : 'text-red-500'}
              valueClassName={data.profitMonth.totalProfit >= 0 ? 'text-primary' : 'text-red-500'}
              badge={{
                text: data.profitMonth.isPartial
                  ? `Parcial · ${formatPercentage(data.profitMonth.margin)} margen`
                  : `${formatPercentage(data.profitMonth.margin)} ${data.profitMonth.totalProfit >= 0 ? 'margen' : 'pérdida'}`,
                className: data.profitMonth.isPartial
                  ? 'text-amber-600'
                  : data.profitMonth.totalProfit >= 0
                    ? 'text-green-600'
                    : 'text-red-600',
              }}
              footer={
                <p className="text-sm font-medium leading-relaxed text-foreground/50">
                  {data.profitMonth.itemsWithoutCost > 0
                    ? `${formatPercentage(data.profitMonth.uncostedRevenuePercent)} de ventas sin costo (${data.profitMonth.itemsWithoutCost} ${data.profitMonth.itemsWithoutCost === 1 ? 'ud.' : 'uds.'}).`
                    : data.profitMonth.totalProfit >= 0
                      ? 'Antes de gastos operativos e impuestos.'
                      : 'Los costos superaron las ventas con costo.'}
                </p>
              }
            />

            <KPIs
              title="Por cobrar"
              value={formatCurrency(data.debtCustomers.totalDebt)}
              icon={WalletIcon}
              iconClassName="text-amber-500"
              badge={{
                text: `${data.debtCustomers.totalCustomersWithDebt} ${data.debtCustomers.totalCustomersWithDebt === 1 ? 'cliente' : 'clientes'}`,
                className: 'text-primary/60',
              }}
              footer={
                <p className="text-sm font-medium leading-relaxed text-foreground/50">
                  Cobrado: {formatCurrency(data.paymentsCollected.totalRevenue)} (
                  {data.paymentsCollected.totalPayments})
                </p>
              }
            />
          </div>

          <div className="grid grid-cols-1 @3xl:grid-cols-2 gap-4">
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
