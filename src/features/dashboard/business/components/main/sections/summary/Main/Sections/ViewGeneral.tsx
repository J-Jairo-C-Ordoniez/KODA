'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  HandCoinsIcon,
  WarningCircleIcon,
  ShoppingBagIcon,
  MoneyIcon,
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
  onNavigateTab: (tab: string) => void;
}

export default function ViewGeneral({ activeTab, onNavigateTab }: ViewGeneralProps) {
  const [trendDays, setTrendDays] = useState<7 | 30>(30);
  const { data, isLoading, error } = useTabStats<GeneralStats>(activeTab, {
    trendDays,
  });

  const cashSalesToday = data
    ? data.salesToday.cashRevenue + data.salesToday.transferRevenue
    : 0;

  return (
    <section className="space-y-5 animate-in fade-in duration-500">
      <SummarySectionHeader
        title="Tu día,"
        highlight="en claro."
      />

      {isLoading && <Loader />}
      {error && <Error message={error} />}

      {data && (
        <>
          <div className="grid grid-cols-1 @2xl:grid-cols-2 gap-4">
            <KPIs
              title="Entró hoy"
              value={formatCurrency(data.cashFlowToday.totalIn)}
              icon={MoneyIcon}
              accentColorClassName="text-emerald-600"
              badge={{ text: 'Caja real' }}
              actionLabel="Ir a Finanzas"
              onAction={() => onNavigateTab('finances')}
              footer={
                <p>
                  Efectivo{' '}
                  <span className="font-semibold text-primary tabular-nums">
                    {formatCurrency(data.cashFlowToday.cashIn)}
                  </span>{' '}
                  · Transf.{' '}
                  <span className="font-semibold text-primary tabular-nums">
                    {formatCurrency(data.cashFlowToday.transferIn)}
                  </span>
                </p>
              }
            />

            <KPIs
              title="Vendido hoy"
              value={formatCurrency(data.salesToday.totalRevenue)}
              icon={ShoppingBagIcon}
              accentColorClassName="text-editorial-blue"
              badge={{
                text: `${data.salesToday.totalOrders} ${data.salesToday.totalOrders === 1 ? 'venta' : 'ventas'} · ${data.salesToday.totalItems} ${data.salesToday.totalItems === 1 ? 'prenda' : 'prendas'}`,
              }}
              actionLabel="Ver ventas de hoy"
              onAction={() => onNavigateTab('sales')}
              footer={
                <p>
                  Contado{' '}
                  <span className="font-semibold text-primary tabular-nums">
                    {formatCurrency(cashSalesToday)}
                  </span>
                  {data.salesToday.debtRevenue > 0 ? (
                    <>
                      {' '}
                      · Fiado{' '}
                      <span className="font-semibold text-primary tabular-nums">
                        {formatCurrency(data.salesToday.debtRevenue)}
                      </span>
                    </>
                  ) : (
                    ' · Sin fiados hoy'
                  )}
                </p>
              }
            />

            <KPIs
              title="Abonos de hoy"
              value={formatCurrency(data.paymentsToday.totalRevenue)}
              icon={HandCoinsIcon}
              accentColorClassName="text-[#9353d3]"
              badge={
                data.paymentsToday.totalPayments > 0
                  ? {
                      text: `${data.paymentsToday.totalPayments} ${data.paymentsToday.totalPayments === 1 ? 'abono' : 'abonos'}`,
                    }
                  : { text: 'Sin abonos' }
              }
              actionLabel="Ver abonos de hoy"
              onAction={() => onNavigateTab('payments')}
              footer={
                data.paymentsToday.totalPayments === 0 ? (
                  <p>Aún no te abonan a fiados.</p>
                ) : (
                  <p>
                    Efectivo{' '}
                    <span className="font-semibold text-primary tabular-nums">
                      {formatCurrency(data.paymentsToday.cashRevenue)}
                    </span>{' '}
                    · Transf.{' '}
                    <span className="font-semibold text-primary tabular-nums">
                      {formatCurrency(data.paymentsToday.transferRevenue)}
                    </span>
                  </p>
                )
              }
            />

            <KPIs
              title="Por revisar"
              value={data.urgentAlerts.total}
              icon={WarningCircleIcon}
              accentColorClassName={
                data.urgentAlerts.zeroStockCount > 0
                  ? 'text-red-600'
                  : data.urgentAlerts.total > 0
                    ? 'text-amber-600'
                    : 'text-emerald-600'
              }
              badge={
                data.urgentAlerts.total > 0
                  ? {
                      text: 'Requiere atención',
                      className:
                        data.urgentAlerts.zeroStockCount > 0
                          ? 'text-red-600 font-medium'
                          : 'text-amber-600 font-medium',
                    }
                  : { text: 'Todo al día' }
              }
              onAction={
                data.urgentAlerts.criticalStockCount > 0
                  ? () => onNavigateTab('inventory')
                  : undefined
              }
              actionHref={
                data.urgentAlerts.criticalStockCount === 0 && data.urgentAlerts.severeDebtsCount > 0
                  ? '/dashboard/business/customers'
                  : undefined
              }
              actionLabel={
                data.urgentAlerts.criticalStockCount > 0
                  ? 'Revisar inventario'
                  : data.urgentAlerts.severeDebtsCount > 0
                    ? 'Ir a Clientes'
                    : undefined
              }
              footer={
                <ul className="space-y-1">
                  {data.urgentAlerts.criticalStockCount > 0 && (
                    <li>
                      <Link
                        href="/dashboard/business/products"
                        className="hover:underline underline-offset-4"
                      >
                        <span className="font-semibold text-primary tabular-nums">
                          {data.urgentAlerts.criticalStockCount}
                        </span>{' '}
                        {data.urgentAlerts.criticalStockCount === 1
                          ? 'talla por reponer'
                          : 'tallas por reponer'}
                        {data.urgentAlerts.zeroStockCount > 0
                          ? ` (${data.urgentAlerts.zeroStockCount} agotadas)`
                          : ''}
                      </Link>
                    </li>
                  )}

                  {data.urgentAlerts.severeDebtsCount > 0 && (
                    <li>
                      <Link
                        href="/dashboard/business/customers"
                        className="hover:underline underline-offset-4"
                      >
                        <span className="font-semibold text-primary tabular-nums">
                          {data.urgentAlerts.severeDebtsCount}
                        </span>{' '}
                        {data.urgentAlerts.severeDebtsCount === 1
                          ? 'cliente vencido (+30d)'
                          : 'clientes vencidos (+30d)'}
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

          <SalesTrendCard
            salesTrend={data.salesTrend}
            trendDays={trendDays}
            onChangeDays={setTrendDays}
          />

          <TeamTodayCard members={data.teamToday} />
        </>
      )}
    </section>
  );
}
