'use client';

import { useState } from 'react';
import {
  WalletIcon,
  TrendUpIcon,
  PiggyBankIcon,
} from '@phosphor-icons/react';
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
  onNavigateTab: (tab: string) => void;
}

const PERIOD_OPTIONS: Array<{ value: FinancePeriod; label: string }> = [
  { value: 'current_month', label: 'Este mes' },
  { value: 'previous_month', label: 'Mes pasado' },
];

export default function Finances({ activeTab, onNavigateTab }: FinancesProps) {
  const [period, setPeriod] = useState<FinancePeriod>('current_month');
  const { data, isLoading, error } = useTabStats<FinanceStats>(activeTab, {
    period,
  });

  return (
    <section className="flex min-h-[calc(100svh-7rem)] flex-col gap-5 animate-in fade-in duration-500 md:min-h-[calc(100svh-4rem)]">
      <SummarySectionHeader
        title="Tus números,"
        highlight="sin dudas."
      />

      {isLoading && <Loader />}
      {error && <Error message={error} />}

      {data && (
        <>
          <div className="grid grid-cols-1 @2xl:grid-cols-2 gap-4">
            <KPIs
              title="Vendido"
              value={formatCurrency(data.salesMonth.totalRevenue)}
              icon={TrendUpIcon}
              accentColorClassName="text-editorial-blue"
              badge={{
                text: `${data.salesMonth.totalOrders} ${data.salesMonth.totalOrders === 1 ? 'venta' : 'ventas'}`,
              }}
              actionLabel="Ver historial de ventas"
              onAction={() => onNavigateTab('sales')}
              footer={
                <p>
                  Contado{' '}
                  <span className="font-semibold text-primary tabular-nums">
                    {formatCurrency(data.salesMonth.cashRevenue + data.salesMonth.transferRevenue)}
                  </span>{' '}
                  · Fiado{' '}
                  <span className="font-semibold text-primary tabular-nums">
                    {formatCurrency(data.salesMonth.debtRevenue)}
                  </span>
                </p>
              }
            />

            <KPIs
              title="Ganancia bruta est."
              value={formatCurrency(data.profitMonth.totalProfit)}
              icon={PiggyBankIcon}
              accentColorClassName={
                data.profitMonth.isPartial
                  ? 'text-amber-600'
                  : data.profitMonth.totalProfit >= 0
                    ? 'text-emerald-600'
                    : 'text-red-600'
              }
              badge={{
                text: data.profitMonth.isPartial
                  ? `Parcial · ${formatPercentage(data.profitMonth.margin)} margen`
                  : `${formatPercentage(data.profitMonth.margin)} ${data.profitMonth.totalProfit >= 0 ? 'margen' : 'pérdida'}`,
                className: data.profitMonth.isPartial
                  ? 'text-amber-600 font-medium'
                  : data.profitMonth.totalProfit < 0
                    ? 'text-red-600 font-medium'
                    : undefined,
              }}
              actionHref={
                data.profitMonth.itemsWithoutCost > 0
                  ? '/dashboard/business/products'
                  : undefined
              }
              actionLabel={
                data.profitMonth.itemsWithoutCost > 0
                  ? 'Revisar costos en Productos'
                  : undefined
              }
              footer={
                <p>
                  {data.profitMonth.itemsWithoutCost > 0 ? (
                    <>
                      <span className="font-semibold text-primary tabular-nums">
                        {formatPercentage(data.profitMonth.uncostedRevenuePercent)}
                      </span>{' '}
                      sin costo (
                      <span className="font-semibold text-primary tabular-nums">
                        {data.profitMonth.itemsWithoutCost}
                      </span>{' '}
                      {data.profitMonth.itemsWithoutCost === 1 ? 'ud.' : 'uds.'})
                    </>
                  ) : data.profitMonth.totalProfit >= 0 ? (
                    'Antes de gastos e impuestos.'
                  ) : (
                    'Los costos superaron las ventas con costo.'
                  )}
                </p>
              }
            />

            <div className="@2xl:col-span-2">
              <KPIs
                title="Por cobrar"
                value={formatCurrency(data.debtCustomers.totalDebt)}
                icon={WalletIcon}
                accentColorClassName="text-amber-600"
                badge={{
                  text: `${data.debtCustomers.totalCustomersWithDebt} ${data.debtCustomers.totalCustomersWithDebt === 1 ? 'cliente' : 'clientes'}`,
                }}
                actionHref="/dashboard/business/customers"
                actionLabel="Ir a Clientes"
                footer={
                  <p>
                    Cobrado:{' '}
                    <span className="font-semibold text-primary tabular-nums">
                      {formatCurrency(data.paymentsCollected.totalRevenue)}
                    </span>{' '}
                    ({data.paymentsCollected.totalPayments})
                  </p>
                }
              />
            </div>
          </div>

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
        </>
      )}

      <nav
        aria-label="Seleccionar período financiero"
        className="fixed inset-x-0 bottom-[72px] z-30 flex justify-center px-4 pointer-events-none lg:sticky lg:inset-x-auto lg:bottom-6 lg:mt-auto lg:px-0 lg:pt-6"
      >
        <div
          className="pointer-events-auto inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full bg-primary/7 p-1 backdrop-blur-md [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label="Período financiero"
        >
          {PERIOD_OPTIONS.map((option) => {
            const active = period === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => setPeriod(option.value)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-normal leading-relaxed outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-accent sm:px-5 sm:py-2 sm:text-base cursor-pointer ${
                  active
                    ? 'bg-primary text-background shadow-sm'
                    : 'text-foreground/75 hover:bg-primary/8 hover:text-foreground'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </nav>
    </section>
  );
}
