'use client';

import { useState } from 'react';
import {
  CaretLeftIcon,
  CaretRightIcon,
  ClockIcon,
  DeviceMobileIcon,
  HandCoinsIcon,
  MoneyIcon,
  UserCircleIcon,
} from '@phosphor-icons/react';
import useTabStats from '@/features/dashboard/business/hooks/useTabStats';
import {
  PaymentsHistoryItem,
  PaymentsSummaryStats,
  SalesHistoryPeriod,
} from '@/features/dashboard/business/api/dashboard.api';
import { formatCurrency } from '@/lib/formatters';

import Loader from '@/shared/components/Loader';
import Error from '@/shared/components/Error';
import KPIs from '@/features/dashboard/business/components/main/sections/summary/Main/ui/KPIs';
import SummarySectionHeader from '@/features/dashboard/business/components/main/sections/summary/Main/ui/SummarySectionHeader';

interface PaymentsHistoryProps {
  activeTab: string;
}

const PERIOD_OPTIONS: Array<{ value: SalesHistoryPeriod; label: string }> = [
  { value: 'today', label: 'Hoy' },
  { value: 'last_7_days', label: 'Última semana' },
  { value: 'current_month', label: 'Este mes' },
];

const PAYMENT_METHOD_META: Record<
  PaymentsHistoryItem['paymentMethod'],
  { label: string; badgeClass: string; iconClass: string; Icon: React.ElementType }
> = {
  cash: {
    label: 'Efectivo',
    badgeClass: 'bg-emerald-500/12 text-emerald-700',
    iconClass: 'bg-emerald-500/10 text-emerald-600',
    Icon: MoneyIcon,
  },
  transfer: {
    label: 'Transferencia',
    badgeClass: 'bg-[#4c83df]/12 text-[#2f66c4]',
    iconClass: 'bg-[#4c83df]/10 text-[#2f66c4]',
    Icon: DeviceMobileIcon,
  },
  online: {
    label: 'Online',
    badgeClass: 'bg-[#4c83df]/12 text-[#2f66c4]',
    iconClass: 'bg-[#4c83df]/10 text-[#2f66c4]',
    Icon: DeviceMobileIcon,
  },
};

export default function PaymentsHistory({ activeTab }: PaymentsHistoryProps) {
  const [period, setPeriod] = useState<SalesHistoryPeriod>('today');
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useTabStats<PaymentsSummaryStats>(activeTab, {
    paymentsPeriod: period,
    paymentsPage: page,
  });

  const handlePeriodChange = (nextPeriod: SalesHistoryPeriod) => {
    setPeriod(nextPeriod);
    setPage(1);
  };

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <section className="flex min-h-[calc(100svh-7rem)] flex-col gap-5 animate-in fade-in duration-500 md:min-h-[calc(100svh-4rem)]">
      <SummarySectionHeader
        title="Cada abono,"
        highlight="al día."
      />

      {isLoading && <Loader />}
      {error && <Error message={error} />}

      {data && (
        <>
          <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2">
            <KPIs
              title="Total recaudado"
              value={formatCurrency(data.summary.totalRevenue)}
              icon={HandCoinsIcon}
              accentColorClassName="text-emerald-600"
              badge={{
                text: `${data.summary.totalPayments} ${data.summary.totalPayments === 1 ? 'abono' : 'abonos'}`,
              }}
              actionHref="/dashboard/business/customers"
              actionLabel="Ir a Clientes"
              footer={
                <p>
                  Efectivo{' '}
                  <span className="font-semibold text-primary tabular-nums">
                    {formatCurrency(data.summary.cashRevenue)}
                  </span>{' '}
                  · Transf.{' '}
                  <span className="font-semibold text-primary tabular-nums">
                    {formatCurrency(data.summary.transferRevenue)}
                  </span>
                </p>
              }
            />

            <KPIs
              title="Abono promedio"
              value={formatCurrency(data.summary.averagePayment)}
              icon={MoneyIcon}
              accentColorClassName="text-[#9353d3]"
              badge={{ text: data.periodLabel }}
              footer={<p>Promedio por pago recibido en el período.</p>}
            />
          </div>

          <article className="flex flex-col justify-between gap-6 rounded-3xl border border-primary/[0.06] bg-background p-6 shadow-[0_14px_38px_rgba(9,9,11,0.06)]">
            <div>
              <header className="mb-6 flex items-start gap-3">
                <HandCoinsIcon
                  size={28}
                  weight="regular"
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-primary"
                />
                <div className="min-w-0">
                  <h3 className="text-base font-semibold leading-snug tracking-[-0.02em] text-primary sm:text-lg">
                    Abonos registrados.
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-foreground/55 sm:text-sm">
                    Pagos recibidos de clientes con saldo pendiente.
                  </p>
                </div>
              </header>

              {data.items.length === 0 ? (
                <div className="flex min-h-36 flex-col items-center justify-center py-8 text-center">
                  <p className="text-sm text-foreground/60">
                    Aún no hay abonos registrados en {data.periodLabel.toLowerCase()}.
                  </p>
                </div>
              ) : (
                <ul className="flex flex-col divide-y divide-primary/8">
                  {data.items.map((payment) => {
                    const method =
                      PAYMENT_METHOD_META[payment.paymentMethod] ?? PAYMENT_METHOD_META.cash;
                    const MethodIcon = method.Icon;
                    const dateFormatted = new Date(payment.createdAt).toLocaleDateString('es-CO', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    });

                    return (
                      <li
                        key={payment.paymentId}
                        className="flex flex-col gap-3 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                      >
                        <div className="flex min-w-0 flex-1 items-start gap-3.5 sm:items-center">
                          <span
                            className={`flex size-10 shrink-0 items-center justify-center rounded-full ${method.iconClass}`}
                          >
                            <MethodIcon size={19} weight="regular" aria-hidden="true" />
                          </span>

                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="truncate text-base font-semibold leading-snug tracking-[-0.015em] text-primary">
                                {payment.customerName}
                              </span>
                              <span
                                className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${method.badgeClass}`}
                              >
                                {method.label}
                              </span>
                            </div>

                            <p className="truncate text-sm font-normal text-foreground/65">
                              {payment.note || 'Abono a deuda'}
                              <span className="mx-1.5 text-foreground/25">·</span>
                              <span className="font-mono text-xs text-foreground/50 tabular-nums">
                                #{payment.paymentId.slice(-6).toUpperCase()}
                              </span>
                            </p>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-xs font-medium text-foreground/65 sm:text-sm">
                              <span className="inline-flex items-center gap-1.5 tabular-nums">
                                <ClockIcon
                                  size={14}
                                  weight="regular"
                                  aria-hidden="true"
                                  className="shrink-0 text-foreground/45"
                                />
                                {dateFormatted}
                              </span>

                              {payment.receivedBy && (
                                <span className="inline-flex min-w-0 items-center gap-1.5">
                                  <UserCircleIcon
                                    size={14}
                                    weight="regular"
                                    aria-hidden="true"
                                    className="shrink-0 text-foreground/45"
                                  />
                                  <span className="truncate">{payment.receivedBy}</span>
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0 pl-[54px] sm:pl-0 sm:text-right">
                          <p className="text-xl font-semibold leading-none tracking-tight text-emerald-600 tabular-nums">
                            +{formatCurrency(payment.amount)}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {totalPages > 1 && (
              <footer className="flex items-center justify-between gap-3 border-t border-primary/8 pt-3.5">
                <p className="text-xs font-medium text-foreground/55 tabular-nums sm:text-sm">
                  Página {data.page} de {totalPages}
                </p>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                    aria-label="Página anterior"
                    className="flex size-8 cursor-pointer items-center justify-center rounded-full bg-primary/7 text-primary/75 transition-colors hover:bg-primary/12 hover:text-primary disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <CaretLeftIcon size={15} weight="bold" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={!data.hasMore}
                    onClick={() => setPage((prev) => prev + 1)}
                    aria-label="Página siguiente"
                    className="flex size-8 cursor-pointer items-center justify-center rounded-full bg-primary/7 text-primary/75 transition-colors hover:bg-primary/12 hover:text-primary disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <CaretRightIcon size={15} weight="bold" aria-hidden="true" />
                  </button>
                </div>
              </footer>
            )}
          </article>
        </>
      )}

      <nav
        aria-label="Seleccionar período de abonos"
        className="pointer-events-none fixed inset-x-0 bottom-[72px] z-30 flex justify-center px-4 lg:sticky lg:inset-x-auto lg:bottom-6 lg:mt-auto lg:px-0 lg:pt-6"
      >
        <div
          className="pointer-events-auto inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full bg-primary/7 p-1 backdrop-blur-md [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label="Período de abonos"
        >
          {PERIOD_OPTIONS.map((option) => {
            const active = period === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => handlePeriodChange(option.value)}
                className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-normal leading-relaxed outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-accent sm:px-5 sm:py-2 sm:text-base ${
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
