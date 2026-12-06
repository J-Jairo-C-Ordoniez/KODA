'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  WalletIcon,
  WarningCircleIcon,
  ShoppingBagIcon,
  MoneyIcon,
  ArrowClockwiseIcon,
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

  return (
    <section className="space-y-5 animate-in fade-in duration-500">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl tracking-tight leading-tight font-bold">
            Resumen del día
          </h2>
          <p className="text-base sm:text-lg md:text-xl font-normal leading-relaxed text-foreground/75">
            Lo que entró a caja, lo vendido y lo que vale revisar.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="inline-flex items-center gap-2 self-start sm:self-auto rounded-full border border-primary/10 bg-background/80 px-3.5 py-2 text-sm font-medium text-primary/80 hover:bg-primary/5 hover:text-primary transition-colors cursor-pointer disabled:opacity-50"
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
      </header>

      {isLoading && <Loader />}
      {error && <Error message={error} />}

      {data && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <KPIs
              title="Entró hoy"
              value={formatCurrency(data.cashFlowToday.totalIn)}
              icon={MoneyIcon}
              iconClassName="text-emerald-600"
              badge={{ text: 'Caja real', className: 'text-emerald-700' }}
              footer={
                <p className="text-sm font-medium leading-relaxed text-foreground/50">
                  Efectivo {formatCurrency(data.cashFlowToday.cashIn)} · Transf.{' '}
                  {formatCurrency(data.cashFlowToday.transferIn)}
                </p>
              }
            />

            <KPIs
              title="Vendido hoy"
              value={formatCurrency(data.salesToday.totalRevenue)}
              icon={ShoppingBagIcon}
              badge={{
                text: `${data.salesToday.totalOrders} ${data.salesToday.totalOrders === 1 ? 'venta' : 'ventas'} · ${data.salesToday.totalItems} ${data.salesToday.totalItems === 1 ? 'prenda' : 'prendas'}`,
              }}
              footer={
                <p className="text-sm font-medium leading-relaxed text-foreground/50">
                  Contado {formatCurrency(cashSalesToday)}
                  {data.salesToday.debtRevenue > 0
                    ? ` · Fiado ${formatCurrency(data.salesToday.debtRevenue)}`
                    : ' · Sin fiados hoy'}
                </p>
              }
            />

            <KPIs
              title="Abonos de hoy"
              value={formatCurrency(data.paymentsToday.totalRevenue)}
              icon={WalletIcon}
              iconClassName="text-green-600"
              badge={
                data.paymentsToday.totalPayments > 0
                  ? {
                      text: `${data.paymentsToday.totalPayments} ${data.paymentsToday.totalPayments === 1 ? 'abono' : 'abonos'}`,
                      className: 'text-green-600',
                    }
                  : { text: 'Sin abonos' }
              }
              footer={
                <p className="text-sm font-medium leading-relaxed text-foreground/50">
                  {data.paymentsToday.totalPayments === 0
                    ? 'Aún no te abonan a fiados.'
                    : `Efectivo ${formatCurrency(data.paymentsToday.cashRevenue)} · Transf. ${formatCurrency(data.paymentsToday.transferRevenue)}`}
                </p>
              }
            />

            <KPIs
              title="Por revisar"
              value={data.urgentAlerts.total}
              icon={WarningCircleIcon}
              iconClassName={
                data.urgentAlerts.zeroStockCount > 0
                  ? 'text-red-600'
                  : data.urgentAlerts.total > 0
                    ? 'text-amber-600'
                    : 'text-primary'
              }
              valueClassName={
                data.urgentAlerts.zeroStockCount > 0
                  ? 'text-red-600'
                  : data.urgentAlerts.total > 0
                    ? 'text-amber-600'
                    : 'text-primary'
              }
              badge={
                data.urgentAlerts.total > 0
                  ? {
                      text: 'Requiere atención',
                      className:
                        data.urgentAlerts.zeroStockCount > 0 ? 'text-red-600' : 'text-amber-600',
                    }
                  : { text: 'Todo al día', className: 'text-green-600' }
              }
              footer={
                <ul className="space-y-1">
                  {data.urgentAlerts.criticalStockCount > 0 && (
                    <li>
                      <Link
                        href="/dashboard/business/products"
                        className="inline-flex items-center gap-1.5 text-sm font-medium leading-relaxed text-amber-600 hover:underline underline-offset-4"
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
                        <ArrowRightIcon size={13} weight="bold" aria-hidden="true" />
                      </Link>
                    </li>
                  )}

                  {data.urgentAlerts.severeDebtsCount > 0 && (
                    <li>
                      <Link
                        href="/dashboard/business/customers"
                        className="inline-flex items-center gap-1.5 text-sm font-medium leading-relaxed text-amber-600 hover:underline underline-offset-4"
                      >
                        <span>
                          {data.urgentAlerts.severeDebtsCount}{' '}
                          {data.urgentAlerts.severeDebtsCount === 1
                            ? 'cliente vencido (+30d)'
                            : 'clientes vencidos (+30d)'}
                        </span>
                        <ArrowRightIcon size={13} weight="bold" aria-hidden="true" />
                      </Link>
                    </li>
                  )}

                  {data.urgentAlerts.total === 0 && (
                    <li className="text-sm font-medium leading-relaxed text-primary/50">
                      Sin agotados ni deudas vencidas.
                    </li>
                  )}
                </ul>
              }
            />
          </div>

          <div className="grid grid-cols-1 min-[1680px]:grid-cols-12 gap-4">
            <div className="min-[1680px]:col-span-7">
              <SalesTrendCard
                salesTrend={data.salesTrend}
                trendDays={trendDays}
                onChangeDays={setTrendDays}
              />
            </div>

            <div className="min-[1680px]:col-span-5">
              <TeamTodayCard members={data.teamToday} />
            </div>
          </div>
        </>
      )}
    </section>
  );
}
