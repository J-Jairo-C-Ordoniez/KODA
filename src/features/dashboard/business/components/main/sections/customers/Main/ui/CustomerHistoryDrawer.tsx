'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BookOpenIcon,
  MinusCircleIcon,
  PlusCircleIcon,
  ShoppingBagIcon,
  SpinnerGapIcon,
  WalletIcon,
  XIcon,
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
  const [mounted, setMounted] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [historyData, setHistoryData] = useState<CustomerHistoryData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [displayedCustomer, setDisplayedCustomer] = useState<Customer | null>(customer);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (customer) {
      setDisplayedCustomer(customer);
    }
  }, [customer]);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      const animationFrame = window.requestAnimationFrame(() => setIsVisible(true));
      return () => window.cancelAnimationFrame(animationFrame);
    }

    setIsVisible(false);
    const closeTimer = window.setTimeout(() => setShouldRender(false), 300);
    return () => window.clearTimeout(closeTimer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && customer) {
      setIsLoading(true);
      onFetchHistory(customer.customerId).then((data) => {
        setHistoryData(data);
        setIsLoading(false);
      });
    }
  }, [isOpen, customer, onFetchHistory]);

  if (!shouldRender || !mounted || !displayedCustomer) return null;

  return createPortal(
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 z-140 bg-[#1e1b17]/30 backdrop-blur-sm transition-opacity duration-300 ${
          isVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Cuaderno digital"
        className={`fixed inset-y-0 right-0 z-150 flex h-full w-full max-w-lg flex-col border-l border-primary/10 bg-[#f8f7f3] text-primary shadow-2xl transition-transform duration-300 ease-out ${
          isVisible ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <header className="flex items-start justify-between gap-4 border-b border-primary/10 px-6 pb-5 pt-6">
          <div className="flex min-w-0 items-center gap-3.5">
            <UserAvatar
              name={displayedCustomer.name}
              size={44}
              shape="circle"
              interactive={false}
            />
            <div className="min-w-0">
              <h3 className="truncate text-xl font-semibold leading-tight tracking-[-0.025em] text-primary">
                {displayedCustomer.name}
              </h3>
              <p className="mt-0.5 text-sm font-medium text-foreground/60 tabular-nums">
                Cuaderno digital · {displayedCustomer.phone}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar cuaderno"
            className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-primary/75 transition-colors hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <XIcon size={20} weight="regular" aria-hidden="true" />
          </button>
        </header>

        <div className="flex items-center justify-between gap-4 border-b border-primary/10 px-6 py-5">
          <div className="min-w-0">
            <span className="block text-xs font-medium text-foreground/55 sm:text-sm">
              Saldo pendiente
            </span>
            <p
              className={`mt-1.5 text-3xl font-semibold leading-none tracking-tight tabular-nums ${
                displayedCustomer.totalDebt > 0 ? 'text-amber-600' : 'text-emerald-600'
              }`}
            >
              {formatCurrency(displayedCustomer.totalDebt)}
            </p>
          </div>

          {displayedCustomer.totalDebt > 0 && (
            <Button
              type="button"
              variant="dark"
              shape="pill"
              size="md"
              onClick={() => {
                onClose();
                onOpenPayment(displayedCustomer);
              }}
              className="shrink-0 gap-2"
            >
              <WalletIcon size={17} weight="regular" aria-hidden="true" />
              <span>Abonar</span>
            </Button>
          )}
        </div>

        <div className="custom-scrollbar flex-1 space-y-5 overflow-y-auto px-6 py-5">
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
                  if (!displayedCustomer) return;
                  setIsLoading(true);
                  onFetchHistory(displayedCustomer.customerId).then((data) => {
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
            <div className="relative space-y-4 pl-6 before:absolute before:bottom-3 before:left-2.5 before:top-3 before:w-px before:bg-primary/12">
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
                      className={`absolute -left-6 top-4 flex size-5 items-center justify-center rounded-full border-2 border-[#f8f7f3] ${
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

                    <article className="space-y-3 rounded-3xl border border-primary/[0.06] bg-background p-5 shadow-[0_10px_28px_rgba(9,9,11,0.05)]">
                      <div className="flex items-start justify-between gap-3">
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
                          <p className="mt-1.5 text-xs font-medium text-foreground/55">
                            {dateFormatted}
                          </p>
                          {isAbono && (
                            <p className="mt-0.5 text-xs text-foreground/60">
                              Recibido por:{' '}
                              <span className="font-semibold text-primary">
                                {event.receivedBy || 'Sin responsable'}
                              </span>
                            </p>
                          )}
                        </div>

                        <div className="shrink-0 text-right">
                          <p
                            className={`text-base font-semibold tracking-tight tabular-nums ${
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
                          <p className="mt-0.5 text-xs font-medium text-foreground/50 tabular-nums">
                            Saldo: {formatCurrency(event.balanceAfter)}
                          </p>
                        </div>
                      </div>

                      {event.items && event.items.length > 0 && (
                        <div className="space-y-1.5 border-t border-primary/8 pt-3">
                          <p className="flex items-center gap-1.5 text-xs font-medium text-foreground/50">
                            <ShoppingBagIcon size={13} weight="regular" aria-hidden="true" />
                            Artículos
                          </p>
                          <ul className="space-y-1 text-xs text-foreground/75 sm:text-sm">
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
        </div>

        <footer className="flex items-center justify-end gap-3 border-t border-primary/10 px-6 py-5">
          <Button type="button" variant="outline" shape="pill" size="md" onClick={onClose}>
            Cerrar
          </Button>
          {displayedCustomer.totalDebt > 0 && (
            <Button
              type="button"
              variant="dark"
              shape="pill"
              size="md"
              onClick={() => {
                onClose();
                onOpenPayment(displayedCustomer);
              }}
            >
              Registrar abono
            </Button>
          )}
        </footer>
      </aside>
    </>,
    document.body
  );
}
