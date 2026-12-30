'use client';

import { useEffect, useState } from 'react';
import {
  CaretLeftIcon,
  HandCoinsIcon,
  ReceiptIcon,
} from '@phosphor-icons/react';
import type { Employee } from '@/features/dashboard/business/api/team.api';
import { formatCurrency } from '@/lib/formatters';
import UserAvatar from '@/shared/components/UserAvatar';

type DrawerTab = 'sales' | 'payments';

interface EmployeeDrawerProps {
  isOpen: boolean;
  employee: Employee | null;
  onClose: () => void;
}

const formatPaymentMethod = (method: string) => {
  switch (method) {
    case 'cash':
      return 'Efectivo';
    case 'transfer':
      return 'Transferencia';
    case 'online':
      return 'Online';
    case 'debt':
      return 'Fiado';
    default:
      return method;
  }
};

export default function EmployeeDrawer({
  isOpen,
  employee,
  onClose,
}: EmployeeDrawerProps) {
  const [activeTab, setActiveTab] = useState<DrawerTab>('sales');

  useEffect(() => {
    const scrollContainer = document.getElementById('dashboard-scroll-container');
    if (scrollContainer) {
      scrollContainer.scrollTo({ top: 0, behavior: 'instant' });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [employee?.userId]);

  useEffect(() => {
    setActiveTab('sales');
  }, [employee?.userId]);

  if (!isOpen || !employee) return null;

  const totalAmount = employee.totalSalesAmount ?? 0;
  const totalPaymentsAmount = employee.totalPaymentsAmount ?? 0;
  const paymentsCount = employee._count.payments ?? employee.payments?.length ?? 0;
  const paymentsList = employee.payments ?? [];
  const avgSale = employee._count.sales > 0 ? totalAmount / employee._count.sales : 0;
  const hasMoreSales = employee._count.sales > employee.sales.length;
  const hasMorePayments = paymentsCount > paymentsList.length;

  return (
    <article
      aria-label={`Detalle de ${employee.name}`}
      className="w-full pb-16 animate-in fade-in duration-500"
    >
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-primary/10 pb-5">
        <div className="flex min-w-0 items-center gap-3.5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Volver a equipo"
            title="Volver a equipo"
            className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary/7 text-primary/75 transition-colors hover:bg-primary/12 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <CaretLeftIcon size={20} weight="regular" aria-hidden="true" />
          </button>

          <UserAvatar
            name={employee.email || employee.name}
            src={employee.avatar}
            size={40}
            shape="circle"
            interactive={false}
          />

          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold leading-tight tracking-[-0.025em] text-primary sm:text-xl md:text-2xl">
              {employee.name}
            </h1>
            <p className="mt-0.5 truncate text-xs font-medium text-foreground/60 sm:text-sm">
              {employee.email}
            </p>
          </div>
        </div>
      </header>

      <div className="mb-8 grid grid-cols-2 gap-4 @2xl:grid-cols-4">
        <div className="rounded-3xl border border-primary/[0.06] bg-background p-5 shadow-[0_14px_38px_rgba(9,9,11,0.06)]">
          <span className="block text-xs font-medium text-foreground/55 sm:text-sm">Ventas</span>
          <p className="mt-1.5 text-2xl font-semibold leading-none tracking-tight text-primary tabular-nums sm:text-3xl">
            {employee._count.sales}
          </p>
        </div>

        <div className="rounded-3xl border border-primary/[0.06] bg-background p-5 shadow-[0_14px_38px_rgba(9,9,11,0.06)]">
          <span className="block text-xs font-medium text-foreground/55 sm:text-sm">Total vendido</span>
          <p className="mt-1.5 truncate text-2xl font-semibold leading-none tracking-tight text-primary tabular-nums sm:text-3xl">
            {formatCurrency(totalAmount)}
          </p>
        </div>

        <div className="rounded-3xl border border-primary/[0.06] bg-background p-5 shadow-[0_14px_38px_rgba(9,9,11,0.06)]">
          <span className="block text-xs font-medium text-foreground/55 sm:text-sm">Promedio</span>
          <p className="mt-1.5 truncate text-2xl font-semibold leading-none tracking-tight text-primary tabular-nums sm:text-3xl">
            {formatCurrency(avgSale)}
          </p>
        </div>

        <div className="rounded-3xl border border-primary/[0.06] bg-background p-5 shadow-[0_14px_38px_rgba(9,9,11,0.06)]">
          <span className="block text-xs font-medium text-foreground/55 sm:text-sm">
            Abonos ({paymentsCount})
          </span>
          <p className="mt-1.5 truncate text-2xl font-semibold leading-none tracking-tight text-emerald-600 tabular-nums sm:text-3xl">
            {formatCurrency(totalPaymentsAmount)}
          </p>
        </div>
      </div>

      <section aria-label="Actividad del empleado" className="w-full space-y-6">
        <div className="inline-flex rounded-full bg-primary/7 p-1">
          <button
            type="button"
            aria-pressed={activeTab === 'sales'}
            onClick={() => setActiveTab('sales')}
            className={`cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-sm font-normal leading-relaxed transition-colors sm:px-5 sm:text-base ${
              activeTab === 'sales'
                ? 'bg-primary text-background shadow-sm'
                : 'text-foreground/75 hover:bg-primary/8 hover:text-foreground'
            }`}
          >
            Ventas ({employee._count.sales})
          </button>
          <button
            type="button"
            aria-pressed={activeTab === 'payments'}
            onClick={() => setActiveTab('payments')}
            className={`cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-sm font-normal leading-relaxed transition-colors sm:px-5 sm:text-base ${
              activeTab === 'payments'
                ? 'bg-primary text-background shadow-sm'
                : 'text-foreground/75 hover:bg-primary/8 hover:text-foreground'
            }`}
          >
            Abonos ({paymentsCount})
          </button>
        </div>

        {activeTab === 'sales' && (
          <div className="space-y-3">
            {hasMoreSales && (
              <p className="text-xs font-medium text-foreground/55 sm:text-sm">
                Últimas {employee.sales.length} ventas de {employee._count.sales}
              </p>
            )}

            {employee.sales.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-primary/[0.06] bg-background p-8 py-16 text-center shadow-[0_14px_38px_rgba(9,9,11,0.06)]">
                <ReceiptIcon size={32} weight="regular" aria-hidden="true" className="text-primary/40" />
                <h4 className="mt-3 text-base font-semibold tracking-[-0.02em] text-primary">
                  Sin ventas registradas
                </h4>
                <p className="mt-1 max-w-xs text-sm text-foreground/60">
                  Este empleado aún no ha registrado ventas en el sistema.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-primary/8 rounded-3xl border border-primary/[0.06] bg-background px-6 shadow-[0_14px_38px_rgba(9,9,11,0.06)]">
                {employee.sales.map((sale) => (
                  <li key={sale.saleId} className="flex items-center justify-between gap-4 py-4">
                    <div className="min-w-0">
                      <span className="inline-flex rounded-full bg-primary/7 px-2.5 py-0.5 text-xs font-medium text-foreground/70">
                        {formatPaymentMethod(sale.paymentMethod)}
                      </span>
                      <p className="mt-1 text-xs font-medium text-foreground/55 sm:text-sm">
                        {new Date(sale.createdAt).toLocaleDateString('es-CO', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>

                    <p className="shrink-0 text-base font-semibold tracking-tight text-primary tabular-nums sm:text-lg">
                      {formatCurrency(sale.total)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {activeTab === 'payments' && (
          <div className="space-y-3">
            {hasMorePayments && (
              <p className="text-xs font-medium text-foreground/55 sm:text-sm">
                Últimos {paymentsList.length} abonos de {paymentsCount}
              </p>
            )}

            {paymentsList.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-primary/[0.06] bg-background p-8 py-16 text-center shadow-[0_14px_38px_rgba(9,9,11,0.06)]">
                <HandCoinsIcon size={32} weight="regular" aria-hidden="true" className="text-primary/40" />
                <h4 className="mt-3 text-base font-semibold tracking-[-0.02em] text-primary">
                  Sin abonos recibidos
                </h4>
                <p className="mt-1 max-w-xs text-sm text-foreground/60">
                  Este empleado aún no ha recibido abonos de clientes fiados.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-primary/8 rounded-3xl border border-primary/[0.06] bg-background px-6 shadow-[0_14px_38px_rgba(9,9,11,0.06)]">
                {paymentsList.map((payment) => (
                  <li key={payment.paymentId} className="flex items-start justify-between gap-4 py-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                          {formatPaymentMethod(payment.paymentMethod)}
                        </span>
                        {payment.customer?.name && (
                          <span className="truncate text-sm font-semibold text-primary sm:text-base">
                            {payment.customer.name}
                          </span>
                        )}
                      </div>
                      {payment.note && (
                        <p className="mt-1 text-xs text-foreground/65 sm:text-sm">{payment.note}</p>
                      )}
                      <p className="mt-1 text-xs font-medium text-foreground/55 sm:text-sm">
                        {new Date(payment.createdAt).toLocaleDateString('es-CO', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>

                    <p className="shrink-0 text-base font-semibold tracking-tight text-emerald-600 tabular-nums sm:text-lg">
                      +{formatCurrency(payment.amount)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>
    </article>
  );
}
