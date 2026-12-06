'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  WalletIcon,
  WarningCircleIcon,
  ShoppingBagIcon,
  MoneyIcon,
  ArrowRightIcon,
} from '@phosphor-icons/react';
import useTabStats from '@/features/dashboard/business/hooks/useTabStats';
import { GeneralStats } from '@/features/dashboard/business/api/dashboard.api';
import { formatCurrency } from '@/lib/formatters';

import Loader from '@/shared/components/Loader';
import Error from '@/shared/components/Error';
import KPIs from '@/features/dashboard/business/components/main/sections/summary/Main/ui/KPIs';
import SalesTrendCard from '@/features/dashboard/business/components/main/sections/summary/Main/ui/SalesTrendCard';
import TeamTodayCard from '@/features/dashboard/business/components/main/sections/summary/Main/ui/TeamTodayCard';
import SummarySectionHeader from '@/features/dashboard/business/components/main/sections/summary/Main/ui/SummarySectionHeader';

interface ViewGeneralProps {
  activeTab: string;
  onRefreshSidebar?: () => void;
}

export default function ViewGeneral({ activeTab, onRefreshSidebar }: ViewGeneralProps) {
  const [trendDays, setTrendDays] = useState<7 | 30>(30);
  const { data, isLoading, isRefreshing, error, refresh } = useTabStats<GeneralStats>(activeTab, {
    trendDays,
  });

  const handleRefresh = () => {
    void refresh();
    onRefreshSidebar?.();
  };

  const cashSalesToday = data
    ? data.salesToday.cashRevenue + data.salesToday.transferRevenue
    : 0;
  const generalHighlightColor =
    data && data.urgentAlerts.total > 0 ? 'text-amber-600' : 'text-emerald-600';

  return (
    <section className="space-y-10 sm:space-y-12 animate-in fade-in duration-500">
      <SummarySectionHeader
        title="Así va"
        highlight="tu día."
        highlightClassName={generalHighlightColor}
        description="Lo que entró a caja, lo vendido y lo que vale revisar."
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
      />

      {isLoading && <Loader />}
      {error && <Error message={error} />}

      {data && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            <KPIs
              tone="emerald"
              title="Entró hoy"
              value={formatCurrency(data.cashFlowToday.totalIn)}
              icon={MoneyIcon}
              badge={{ text: 'Caja real' }}
              footer={
                <p>
                  Efectivo {formatCurrency(data.cashFlowToday.cashIn)} · Transf.{' '}
                  {formatCurrency(data.cashFlowToday.transferIn)}
                </p>
              }
            />

            <KPIs
              tone="blue"
              title="Vendido hoy"
              value={formatCurrency(data.salesToday.totalRevenue)}
              icon={ShoppingBagIcon}
              badge={{
                text: `${data.salesToday.totalOrders} ${data.salesToday.totalOrders === 1 ? 'venta' : 'ventas'} · ${data.salesToday.totalItems} ${data.salesToday.totalItems === 1 ? 'prenda' : 'prendas'}`,
              }}
              footer={
                <p>
                  Contado {formatCurrency(cashSalesToday)}
                  {data.salesToday.debtRevenue > 0
                    ? ` · Fiado ${formatCurrency(data.salesToday.debtRevenue)}`
                    : ' · Sin fiados hoy'}
                </p>
              }
            />

            <KPIs
              tone="violet"
              title="Abonos de hoy"
              value={formatCurrency(data.paymentsToday.totalRevenue)}
              icon={WalletIcon}
              badge={{
                text:
                  data.paymentsToday.totalPayments > 0
                    ? `${data.paymentsToday.totalPayments} ${data.paymentsToday.totalPayments === 1 ? 'abono' : 'abonos'}`
                    : 'Sin abonos',
              }}
              footer={
                <p>
                  {data.paymentsToday.totalPayments === 0
                    ? 'Aún no te abonan a fiados.'
                    : `Efectivo ${formatCurrency(data.paymentsToday.cashRevenue)} · Transf. ${formatCurrency(data.paymentsToday.transferRevenue)}`}
                </p>
              }
            />

            <KPIs
              tone={
                data.urgentAlerts.zeroStockCount > 0
                  ? 'crimson'
                  : data.urgentAlerts.total > 0
                    ? 'amber'
                    : 'emerald'
              }
              title="Por revisar"
              value={data.urgentAlerts.total}
              icon={WarningCircleIcon}
              valueClassName={
                data.urgentAlerts.zeroStockCount > 0
                  ? 'text-[#8B3A3A]'
                  : data.urgentAlerts.total > 0
                    ? 'text-amber-700'
                    : 'text-primary'
              }
              badge={{
                text: data.urgentAlerts.total > 0 ? 'Atención' : 'Todo al día',
              }}
              footer={
                <ul className="space-y-1.5">
                  {data.urgentAlerts.criticalStockCount > 0 && (
                    <li>
                      <Link
                        href="/dashboard/business/products"
                        className="inline-flex items-center gap-2 font-medium text-primary hover:underline underline-offset-4"
                      >
                        <span>
                          {data.urgentAlerts.criticalStockCount}{' '}
                          {data.urgentAlerts.criticalStockCount === 1
                            ? 'talla por reponer'
                            : 'tallas por reponer'}
                          {data.urgentAlerts.zeroStockCount > 0
                            ? ` (${data.urgentAlerts.zeroStockCount} agotadas)`
                            : ''}
                        </span>
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-background/90 text-primary shadow-xs">
                          <ArrowRightIcon size={13} weight="bold" aria-hidden="true" />
                        </span>
                      </Link>
                    </li>
                  )}

                  {data.urgentAlerts.severeDebtsCount > 0 && (
                    <li>
                      <Link
                        href="/dashboard/business/customers"
                        className="inline-flex items-center gap-2 font-medium text-primary hover:underline underline-offset-4"
                      >
                        <span>
                          {data.urgentAlerts.severeDebtsCount}{' '}
                          {data.urgentAlerts.severeDebtsCount === 1
                            ? 'cliente vencido (+30d)'
                            : 'clientes vencidos (+30d)'}
                        </span>
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-background/90 text-primary shadow-xs">
                          <ArrowRightIcon size={13} weight="bold" aria-hidden="true" />
                        </span>
                      </Link>
                    </li>
                  )}

                  {data.urgentAlerts.total === 0 && (
                    <li>Sin agotados ni deudas vencidas.</li>
                  )}
                </ul>
              }
            />
          </div>

          <div className="grid grid-cols-1 2xl:grid-cols-12 gap-4">
            <div className="2xl:col-span-7">
              <SalesTrendCard
                salesTrend={data.salesTrend}
                trendDays={trendDays}
                onChangeDays={setTrendDays}
              />
            </div>

            <div className="2xl:col-span-5">
              <TeamTodayCard members={data.teamToday} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
