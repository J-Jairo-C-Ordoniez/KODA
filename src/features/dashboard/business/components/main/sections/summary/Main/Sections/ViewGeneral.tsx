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

  const todayLabel = new Date().toLocaleDateString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'America/Bogota',
  });

  const cashSalesToday = data
    ? data.salesToday.cashRevenue + data.salesToday.transferRevenue
    : 0;

  return (
    <section className="space-y-6 animate-in fade-in duration-500">
      <SummarySectionHeader
        title="Resumen de hoy"
        description={`Mira lo que entró a caja, tus ventas de ${todayLabel} y lo que necesita atención.`}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
      />

      {isLoading && <Loader />}
      {error && <Error message={error} />}

      {data && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <KPIs
              title="Dinero que entró hoy"
              value={formatCurrency(data.cashFlowToday.totalIn)}
              icon={MoneyIcon}
              iconClassName="text-emerald-600"
              badge={{
                text: 'Caja real',
                className: 'text-emerald-700 bg-emerald-500/10',
              }}
              footer={
                <p className="text-sm font-medium leading-relaxed text-foreground/60">
                  Efectivo: {formatCurrency(data.cashFlowToday.cashIn)} · Transferencias:{' '}
                  {formatCurrency(data.cashFlowToday.transferIn)}
                </p>
              }
            />

            <KPIs
              title="Total vendido hoy"
              value={formatCurrency(data.salesToday.totalRevenue)}
              icon={ShoppingBagIcon}
              badge={{
                text: `${data.salesToday.totalOrders} ${data.salesToday.totalOrders === 1 ? 'venta' : 'ventas'} · ${data.salesToday.totalItems} ${data.salesToday.totalItems === 1 ? 'prenda' : 'prendas'}`,
              }}
              footer={
                <p className="text-sm font-medium leading-relaxed text-foreground/60">
                  De contado: {formatCurrency(cashSalesToday)}
                  {data.salesToday.debtRevenue > 0
                    ? ` · Fiado hoy: ${formatCurrency(data.salesToday.debtRevenue)}`
                    : ' · Sin ventas fiadas hoy'}
                </p>
              }
            />

            <KPIs
              title="Abonos recibidos hoy"
              value={formatCurrency(data.paymentsToday.totalRevenue)}
              icon={WalletIcon}
              iconClassName="text-emerald-600"
              badge={
                data.paymentsToday.totalPayments > 0
                  ? {
                      text: `${data.paymentsToday.totalPayments} ${data.paymentsToday.totalPayments === 1 ? 'abono' : 'abonos'}`,
                      className: 'text-emerald-700 bg-emerald-500/10',
                    }
                  : undefined
              }
              footer={
                <p className="text-sm font-medium leading-relaxed text-foreground/60">
                  {data.paymentsToday.totalPayments === 0
                    ? 'Aún no te han abonado a fiados hoy'
                    : `Efectivo: ${formatCurrency(data.paymentsToday.cashRevenue)} · Transf.: ${formatCurrency(data.paymentsToday.transferRevenue)}`}
                </p>
              }
            />

            <KPIs
              title="Por revisar hoy"
              value={data.urgentAlerts.total}
              icon={WarningCircleIcon}
              iconClassName={data.urgentAlerts.total > 0 ? 'text-amber-600' : 'text-emerald-600'}
              valueClassName={data.urgentAlerts.total > 0 ? 'text-amber-600' : 'text-primary'}
              badge={
                data.urgentAlerts.total > 0
                  ? {
                      text: 'Requiere atención',
                      className: 'text-amber-700 bg-amber-500/10',
                    }
                  : {
                      text: 'Todo al día',
                      className: 'text-emerald-700 bg-emerald-500/10',
                    }
              }
              footer={
                <ul className="space-y-1">
                  {data.urgentAlerts.criticalStockCount > 0 && (
                    <li>
                      <Link
                        href="/dashboard/business/products"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 hover:underline underline-offset-4"
                      >
                        <span>
                          {data.urgentAlerts.criticalStockCount}{' '}
                          {data.urgentAlerts.criticalStockCount === 1
                            ? 'talla/color por reponer'
                            : 'tallas/colores por reponer'}
                          {data.urgentAlerts.zeroStockCount > 0
                            ? ` (${data.urgentAlerts.zeroStockCount} agotadas)`
                            : ''}
                        </span>
                        <ArrowRightIcon size={14} weight="bold" aria-hidden="true" />
                      </Link>
                    </li>
                  )}

                  {data.urgentAlerts.severeDebtsCount > 0 && (
                    <li>
                      <Link
                        href="/dashboard/business/customers"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 hover:underline underline-offset-4"
                      >
                        <span>
                          {data.urgentAlerts.severeDebtsCount}{' '}
                          {data.urgentAlerts.severeDebtsCount === 1
                            ? 'cliente con deuda vencida (+30 días)'
                            : 'clientes con deuda vencida (+30 días)'}
                        </span>
                        <ArrowRightIcon size={14} weight="bold" aria-hidden="true" />
                      </Link>
                    </li>
                  )}

                  {data.urgentAlerts.total === 0 && (
                    <li className="text-sm font-medium text-foreground/60">
                      Sin prendas agotadas ni deudas vencidas por ahora.
                    </li>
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
        </>
      )}
    </section>
  );
}
