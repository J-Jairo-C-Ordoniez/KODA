'use client';

import { useState, useEffect } from 'react';
import {
  DeviceMobileIcon,
  MoneyIcon,
  PlusIcon,
  SpinnerGapIcon,
  UserIcon,
  WarningCircleIcon,
  XIcon,
} from '@phosphor-icons/react';
import { formatCurrency } from '@/lib/formatters';
import {
  createCustomerSchema,
  extractCustomersFieldErrors,
  formatColombianPhoneInput,
  normalizeCustomerPhone,
} from '@/features/dashboard/business/schemas/customers.schemas';
import type { CustomerOption } from '@/features/dashboard/business/api/dashboard.api';
import Button from '@/shared/components/Button';

interface CheckoutModalProps {
  isOpen: boolean;
  total: number;
  customers: CustomerOption[];
  isLoadingCustomers: boolean;
  isProcessing: boolean;
  onClose: () => void;
  onLoadCustomers: () => void;
  onCreateCustomer?: (data: { name: string; phone: string }) => Promise<{
    success: boolean;
    customer?: CustomerOption;
    error?: string;
  }>;
  onConfirmCheckout: (data: {
    paymentMethod: 'cash' | 'transfer' | 'debt';
    customerId?: string | null;
    notes?: string;
  }) => Promise<any>;
}

const inputClass =
  'w-full rounded-2xl border border-primary/15 bg-background px-4 py-3.5 text-base font-normal text-primary placeholder:text-foreground/40 outline-none transition-colors duration-200 focus:border-[#4c83df] focus:ring-2 focus:ring-[#4c83df]/20';

export default function CheckoutModal({
  isOpen,
  total,
  customers,
  isLoadingCustomers,
  isProcessing,
  onClose,
  onLoadCustomers,
  onCreateCustomer,
  onConfirmCheckout,
}: CheckoutModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'transfer' | 'debt'>('cash');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [isCreatingCustomer, setIsCreatingCustomer] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');
  const [customerFieldErrors, setCustomerFieldErrors] = useState<Record<string, string[]>>({});
  const [isSavingCustomer, setIsSavingCustomer] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setPaymentMethod('cash');
      setSelectedCustomerId('');
      setNotes('');
      setError(null);
      setIsCreatingCustomer(false);
      setNewCustomerName('');
      setNewCustomerPhone('');
      setCustomerFieldErrors({});
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const selectedCustomer = customers.find((c) => c.customerId === selectedCustomerId);

  const handleSelectPayment = (method: 'cash' | 'transfer' | 'debt') => {
    setPaymentMethod(method);
    setError(null);
    if (method === 'debt' && customers.length === 0) {
      onLoadCustomers();
    }
  };

  const handleCreateCustomer = async () => {
    if (!onCreateCustomer) return;
    setError(null);
    setCustomerFieldErrors({});

    const parsed = createCustomerSchema.safeParse({
      name: newCustomerName,
      phone: newCustomerPhone,
    });

    if (!parsed.success) {
      setCustomerFieldErrors(extractCustomersFieldErrors(parsed.error));
      return;
    }

    setIsSavingCustomer(true);
    const res = await onCreateCustomer({
      name: parsed.data.name,
      phone: normalizeCustomerPhone(parsed.data.phone),
    });
    setIsSavingCustomer(false);

    if (res.success && res.customer) {
      setSelectedCustomerId(res.customer.customerId);
      setIsCreatingCustomer(false);
      setNewCustomerName('');
      setNewCustomerPhone('');
      setCustomerFieldErrors({});
    } else {
      setError(res.error || 'No se pudo crear el cliente.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (paymentMethod === 'debt' && !selectedCustomerId) {
      setError('Para ventas a crédito (Fiado) debes seleccionar o crear un cliente.');
      return;
    }

    const res = await onConfirmCheckout({
      paymentMethod,
      customerId: paymentMethod === 'debt' ? selectedCustomerId : null,
      notes: notes.trim() || undefined,
    });

    if (!res.success) {
      setError(res.error || 'Error al procesar el cobro');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-150 flex items-center justify-center p-4 sm:p-6">
      <div
        onClick={onClose}
        aria-hidden="true"
        className="absolute inset-0 bg-[#1e1b17]/30 backdrop-blur-sm animate-in fade-in duration-200"
      />

      <section
        role="dialog"
        aria-modal="true"
        aria-label="Procesar cobro"
        className="relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-[2rem] border border-primary/10 bg-[#f8f7f3] text-primary shadow-2xl animate-in fade-in zoom-in-95 duration-200 sm:max-w-xl"
      >
        <header className="flex items-start justify-between gap-4 px-6 pb-4 pt-6 sm:px-8 sm:pt-7">
          <div>
            <h2 className="text-2xl font-semibold leading-tight tracking-[-0.03em] text-primary sm:text-3xl">
              Procesar cobro.
            </h2>
            <p className="mt-1 text-sm font-medium text-foreground/60 sm:text-base">
              Confirma el método de pago para registrar la venta.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal de cobro"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-primary/75 transition-colors hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
          >
            <XIcon size={20} weight="regular" aria-hidden="true" />
          </button>
        </header>

        <form
          onSubmit={handleSubmit}
          className="custom-scrollbar flex-1 space-y-6 overflow-y-auto px-6 pb-6 sm:px-8"
        >
          <div className="rounded-3xl border border-primary/[0.06] bg-background px-6 py-5 text-center shadow-[0_14px_38px_rgba(9,9,11,0.06)]">
            <span className="block text-sm font-medium text-foreground/55">
              Total a pagar
            </span>
            <span className="mt-1.5 block text-4xl font-semibold leading-none tracking-tight text-primary tabular-nums sm:text-[2.75rem]">
              {formatCurrency(total)}
            </span>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm font-medium text-red-600"
            >
              <WarningCircleIcon size={18} weight="fill" className="shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-2.5" role="group" aria-labelledby="checkout-payment-method-label">
            <span id="checkout-payment-method-label" className="block text-base font-semibold leading-snug tracking-[-0.02em] text-primary">
              Método de pago
            </span>
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => handleSelectPayment('cash')}
                aria-pressed={paymentMethod === 'cash'}
                className={`flex flex-col items-center justify-center gap-2 rounded-2xl border px-3 py-4 text-sm font-medium transition-all cursor-pointer sm:text-base ${
                  paymentMethod === 'cash'
                    ? 'border-primary bg-primary text-background shadow-sm'
                    : 'border-primary/10 bg-background text-foreground/75 hover:bg-primary/5 hover:text-primary'
                }`}
              >
                <MoneyIcon
                  size={24}
                  weight={paymentMethod === 'cash' ? 'fill' : 'regular'}
                  aria-hidden="true"
                />
                Efectivo
              </button>

              <button
                type="button"
                onClick={() => handleSelectPayment('transfer')}
                aria-pressed={paymentMethod === 'transfer'}
                className={`flex flex-col items-center justify-center gap-2 rounded-2xl border px-3 py-4 text-sm font-medium transition-all cursor-pointer sm:text-base ${
                  paymentMethod === 'transfer'
                    ? 'border-primary bg-primary text-background shadow-sm'
                    : 'border-primary/10 bg-background text-foreground/75 hover:bg-primary/5 hover:text-primary'
                }`}
              >
                <DeviceMobileIcon
                  size={24}
                  weight={paymentMethod === 'transfer' ? 'fill' : 'regular'}
                  aria-hidden="true"
                />
                Transf.
              </button>

              <button
                type="button"
                onClick={() => handleSelectPayment('debt')}
                aria-pressed={paymentMethod === 'debt'}
                className={`flex flex-col items-center justify-center gap-2 rounded-2xl border px-3 py-4 text-sm font-medium transition-all cursor-pointer sm:text-base ${
                  paymentMethod === 'debt'
                    ? 'border-amber-600 bg-amber-600 text-white shadow-sm'
                    : 'border-amber-500/30 bg-background text-amber-800 hover:bg-amber-50'
                }`}
              >
                <UserIcon
                  size={24}
                  weight={paymentMethod === 'debt' ? 'fill' : 'regular'}
                  aria-hidden="true"
                />
                Fiado
              </button>
            </div>
          </div>

          {paymentMethod === 'debt' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="checkout-customer" className="block text-base font-semibold leading-snug tracking-[-0.02em] text-primary">
                  Cliente
                </label>
                {onCreateCustomer && (
                  <button
                    type="button"
                    onClick={() => setIsCreatingCustomer((prev) => !prev)}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-[#4c83df] transition-colors hover:bg-[#4c83df]/10 cursor-pointer"
                  >
                    <PlusIcon size={13} weight="bold" aria-hidden="true" />
                    {isCreatingCustomer ? 'Seleccionar existente' : 'Nuevo cliente'}
                  </button>
                )}
              </div>

              {isCreatingCustomer ? (
                <div className="space-y-3 rounded-3xl border border-primary/[0.06] bg-background p-4 shadow-[0_10px_28px_rgba(9,9,11,0.05)]">
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      value={newCustomerName}
                      onChange={(e) => {
                        setNewCustomerName(e.target.value);
                        if (customerFieldErrors.name) {
                          setCustomerFieldErrors((prev) => ({ ...prev, name: [] }));
                        }
                      }}
                      aria-invalid={Boolean(customerFieldErrors.name?.[0])}
                      placeholder="Nombre del cliente"
                      className={`${inputClass} ${
                        customerFieldErrors.name?.[0]
                          ? 'border-red-500/60 focus:border-red-500 focus:ring-red-500/20'
                          : ''
                      }`}
                    />
                    {customerFieldErrors.name?.[0] && (
                      <p role="alert" className="text-xs font-medium text-red-600 sm:text-sm">
                        {customerFieldErrors.name[0]}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <input
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      value={newCustomerPhone}
                      onChange={(e) => {
                        setNewCustomerPhone(formatColombianPhoneInput(e.target.value));
                        if (customerFieldErrors.phone) {
                          setCustomerFieldErrors((prev) => ({ ...prev, phone: [] }));
                        }
                      }}
                      aria-invalid={Boolean(customerFieldErrors.phone?.[0])}
                      placeholder="300 123 4567"
                      className={`${inputClass} tabular-nums ${
                        customerFieldErrors.phone?.[0]
                          ? 'border-red-500/60 focus:border-red-500 focus:ring-red-500/20'
                          : ''
                      }`}
                    />
                    {customerFieldErrors.phone?.[0] && (
                      <p role="alert" className="text-xs font-medium text-red-600 sm:text-sm">
                        {customerFieldErrors.phone[0]}
                      </p>
                    )}
                  </div>

                  <Button
                    type="button"
                    variant="dark"
                    shape="pill"
                    size="md"
                    fullWidth
                    disabled={isSavingCustomer}
                    onClick={handleCreateCustomer}
                  >
                    {isSavingCustomer ? (
                      <SpinnerGapIcon size={16} className="animate-spin" aria-hidden="true" />
                    ) : (
                      'Guardar y seleccionar'
                    )}
                  </Button>
                </div>
              ) : isLoadingCustomers ? (
                <div className="flex items-center justify-center gap-2 py-4 text-sm font-medium text-foreground/55">
                  <SpinnerGapIcon size={16} className="animate-spin" aria-hidden="true" />
                  Cargando clientes...
                </div>
              ) : (
                <select
                  id="checkout-customer"
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  className={`${inputClass} cursor-pointer`}
                  required
                >
                  <option value="" disabled>
                    -- Selecciona un cliente --
                  </option>
                  {customers.map((c) => (
                    <option key={c.customerId} value={c.customerId}>
                      {c.name}
                      {c.totalDebt > 0 ? ` · Deuda: ${formatCurrency(c.totalDebt)}` : ''}
                      {c.isOverdue ? ' (Vencida)' : ''}
                    </option>
                  ))}
                </select>
              )}

              {selectedCustomer?.isOverdue && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-sm font-medium text-amber-800">
                  <WarningCircleIcon size={18} weight="fill" className="mt-0.5 shrink-0 text-amber-600" aria-hidden="true" />
                  <p>
                    <strong>Riesgo de impago:</strong> este cliente tiene una deuda vencida (+30 días)
                    {selectedCustomer.overdueAmount && selectedCustomer.overdueAmount > 0
                      ? ` de ${formatCurrency(selectedCustomer.overdueAmount)}`
                      : ''}
                    .
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="space-y-2">
            <label htmlFor="checkout-notes" className="block text-base font-semibold leading-snug tracking-[-0.02em] text-primary">
              Nota <span className="font-normal text-foreground/50">(opcional)</span>
            </label>
            <input
              id="checkout-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={255}
              placeholder="Ej: cliente frecuente, entrega en local..."
              className={inputClass}
            />
          </div>
        </form>

        <footer className="flex flex-col-reverse gap-2.5 border-t border-primary/10 px-6 py-5 sm:flex-row sm:items-center sm:justify-end sm:gap-3 sm:px-8">
          <Button
            type="button"
            variant="outline"
            shape="pill"
            size="lg"
            onClick={onClose}
            disabled={isProcessing}
            className="w-full sm:w-auto"
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="dark"
            shape="pill"
            size="lg"
            onClick={handleSubmit}
            disabled={isProcessing || (paymentMethod === 'debt' && !selectedCustomerId)}
            className="w-full sm:w-auto"
          >
            {isProcessing ? (
              <SpinnerGapIcon size={16} className="animate-spin" aria-hidden="true" />
            ) : (
              `Confirmar · ${formatCurrency(total)}`
            )}
          </Button>
        </footer>
      </section>
    </div>
  );
}
