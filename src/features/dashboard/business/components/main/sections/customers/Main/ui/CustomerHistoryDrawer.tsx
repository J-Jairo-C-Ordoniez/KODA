'use client';

import { useEffect, useState } from 'react';
import {
  BookOpenIcon,
  CaretLeftIcon,
  MinusCircleIcon,
  PlusCircleIcon,
  ShoppingBagIcon,
  SpinnerGapIcon,
  WalletIcon,
} from '@phosphor-icons/react';
import { Customer, CustomerHistoryData } from '@/features/dashboard/business/api/customers.api';
import { formatCurrency } from '@/lib/formatters';
import Button from '@/shared/components/Button';
import UserAvatar from '@/shared/components/UserAvatar';

interface CustomerHistoryDrawerProps {
  isOpen: boolean;
  customer: Customer | null;
  historyError?: string | null;
  onClose: () => void;
  onFetchHistory: (customerId: string) => Promise<CustomerHistoryData | null>;
  onOpenPayment: (customer: Customer) => void;
}

export default function CustomerHistoryDrawer({
  isOpen,
  customer,
  historyError,
  onClose,
  onFetchHistory,
  onOpenPayment,
}: CustomerHistoryDrawerProps) {
  const [historyData, setHistoryData] = useState<CustomerHistoryData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const scrollContainer = document.getElementById('dashboard-scroll-container');
    if (scrollContainer) {
      scrollContainer.scrollTo({ top: 0, behavior: 'instant' });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [customer?.customerId]);

  useEffect(() => {
    if (!isOpen || !customer) return;
    setIsLoading(true);
    onFetchHistory(customer.customerId).then((data) => {
      setHistoryData(data);
      setIsLoading(false);
    });
  }, [isOpen, customer, customer?.totalDebt, onFetchHistory]);

  if (!isOpen || !customer) return null;

  return (
    <article
      aria-label={`Cuaderno digital de ${customer.name}`}
      className="w-full pb-16 animate-in fade-in duration-500"
    >
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-primary/10 pb-5">
        <div className="flex min-w-0 items-center gap-3.5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Volver a clientes"
            title="Volver a clientes"
            className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary/7 text-primary/75 transition-colors hover:bg-primary/12 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <CaretLeftIcon size={20} weight="regular" aria-hidden="true" />
          </button>

          <UserAvatar
            name={customer.name}
            size={40}
            shape="circle"
            interactive={false}
          />

          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold leading-tight tracking-[-0.025em] text-primary sm:text-xl md:text-2xl">
              {customer.name}
            </h1>
            <p className="mt-0.5 truncate text-xs font-medium text-foreground/60 tabular-nums sm:text-sm">
              Cuaderno digital · {customer.phone}
            </p>
          </div>
        </div>
      </header>

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-primary/10 pb-6">
        <div className="min-w-0">
          <span className="block text-xs font-medium text-foreground/55 sm:text-sm">
            Saldo pendiente
          </span>
          <p
            className={`mt-1.5 text-3xl font-semibold leading-none tracking-tight tabular-nums sm:text-4xl ${
              customer.totalDebt > 0 ? 'text-amber-600' : 'text-emerald-600'
            }`}
          >
            {formatCurrency(customer.totalDebt)}
          </p>
        </div>

        {customer.totalDebt > 0 && (
          <Button
            type="button"
            variant="dark"
            shape="pill"
            size="lg"
            onClick={() => onOpenPayment(customer)}
            className="shrink-0 gap-2"
          >
            <WalletIcon size={18} weight="regular" aria-hidden="true" />
            <span>Abonar</span>
          </Button>
        )}
      </div>

      <section aria-label="Historial de movimientos" className="w-full max-w-4xl">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-20 text-foreground/55">
            <SpinnerGapIcon size={28} className="animate-spin text-primary" aria-hidden="true" />
            <p className="text-sm font-medium">Cargando movimientos...</p>
          </div>
        ) : historyError ? (
          <div className="space-y-3 rounded-3xl border border-red-500/25 bg-red-500/10 p-6 text-center">
            <p className="text-sm font-medium text-red-600">{historyError}</p>
            <Button
              type="button"
              variant="outline"
              shape="pill"
              size="md"
              onClick={() => {
                setIsLoading(true);
                onFetchHistory(customer.customerId).then((data) => {
                  setHistoryData(data);
                  setIsLoading(false);
                });
              }}
            >
              Reintentar
            </Button>
          </div>
        ) : !historyData || historyData.timeline.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-primary/[0.06] bg-background p-8 py-16 text-center shadow-[0_14px_38px_rgba(9,9,11,0.06)]">
            <BookOpenIcon size={32} weight="regular" aria-hidden="true" className="text-primary/40" />
            <h4 className="mt-3 text-base font-semibold tracking-[-0.02em] text-primary">
              Sin movimientos registrados
            </h4>
            <p className="mt-1 max-w-xs text-sm text-foreground/60">
              Este cliente aún no tiene compras ni abonos registrados.
            </p>
          </div>
        ) : (
          <div className="relative space-y-4 pl-7 before:absolute before:bottom-3 before:left-2.5 before:top-3 before:w-px before:bg-primary/12">
            {historyData.timeline.map((event) => {
              const isAbono = event.type === 'abono';
              const isDebtCharge = event.type === 'charge' && event.paymentMethod === 'debt';
              const dateFormatted = new Date(event.createdAt).toLocaleDateString('es-CO', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <div key={event.id} className="relative">
                  <div
                    className={`absolute -left-7 top-5 flex size-5 items-center justify-center rounded-full border-2 border-background ${
                      isAbono
                        ? 'bg-emerald-600 text-white'
                        : isDebtCharge
                          ? 'bg-amber-500 text-white'
                          : 'bg-primary/50 text-white'
                    }`}
                  >
                    {isAbono ? (
                      <MinusCircleIcon size={12} weight="bold" aria-hidden="true" />
                    ) : (
                      <PlusCircleIcon size={12} weight="bold" aria-hidden="true" />
                    )}
                  </div>

                  <article className="space-y-3 rounded-3xl border border-primary/[0.06] bg-background p-5 shadow-[0_14px_38px_rgba(9,9,11,0.06)] sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            isAbono
                              ? 'bg-emerald-500/12 text-emerald-700'
                              : isDebtCharge
                                ? 'bg-amber-500/12 text-amber-700'
                                : 'bg-primary/7 text-foreground/65'
                          }`}
                        >
                          {isAbono
                            ? 'Abono recibido'
                            : isDebtCharge
                              ? 'Compra a crédito'
                              : 'Compra al contado'}
                        </span>
                        <p className="mt-1.5 text-xs font-medium text-foreground/55 sm:text-sm">
                          {dateFormatted}
                        </p>
                        {isAbono && (
                          <p className="mt-0.5 text-xs text-foreground/60 sm:text-sm">
                            Recibido por:{' '}
                            <span className="font-semibold text-primary">
                              {event.receivedBy || 'Sin responsable'}
                            </span>
                          </p>
                        )}
                      </div>

                      <div className="shrink-0 text-right">
                        <p
                          className={`text-lg font-semibold leading-none tracking-tight tabular-nums sm:text-xl ${
                            isAbono
                              ? 'text-emerald-600'
                              : isDebtCharge
                                ? 'text-amber-700'
                                : 'text-primary'
                          }`}
                        >
                          {isAbono ? '-' : '+'}
                          {formatCurrency(event.amount)}
                        </p>
                        <p className="mt-1 text-xs font-medium text-foreground/50 tabular-nums sm:text-sm">
                          Saldo: {formatCurrency(event.balanceAfter)}
                        </p>
                      </div>
                    </div>

                    {event.items && event.items.length > 0 && (
                      <div className="space-y-1.5 border-t border-primary/8 pt-3">
                        <p className="flex items-center gap-1.5 text-xs font-medium text-foreground/50 sm:text-sm">
                          <ShoppingBagIcon size={14} weight="regular" aria-hidden="true" />
                          Artículos
                        </p>
                        <ul className="space-y-1 text-sm text-foreground/75">
                          {event.items.map((it, idx) => {
                            const hasDiscount = Boolean(it.discountAmount && it.discountAmount > 0);
                            return (
                              <li key={idx} className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <span>
                                    {it.quantity}× {it.name}
                                  </span>
                                  {hasDiscount && (
                                    <span className="ml-1.5 text-xs font-medium text-emerald-600 tabular-nums">
                                      (-{formatCurrency((it.discountAmount ?? 0) * it.quantity)})
                                    </span>
                                  )}
                                </div>
                                <div className="shrink-0 text-right font-medium text-primary tabular-nums">
                                  {hasDiscount && it.originalPrice !== undefined && (
                                    <span className="mr-1.5 text-xs text-foreground/40 line-through">
                                      {formatCurrency(it.originalPrice * it.quantity)}
                                    </span>
                                  )}
                                  <span>{formatCurrency(it.price * it.quantity)}</span>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}

                    {event.note && (
                      <p className="border-t border-primary/8 pt-2.5 text-xs italic text-foreground/60 sm:text-sm">
                        &ldquo;{event.note}&rdquo;
                      </p>
                    )}
                  </article>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </article>
  );
}
