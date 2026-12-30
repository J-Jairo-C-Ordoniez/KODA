'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircleIcon,
  DeviceMobileIcon,
  MoneyIcon,
  SpinnerGapIcon,
  WarningCircleIcon,
  WhatsappLogoIcon,
  XIcon,
} from '@phosphor-icons/react';
import { Customer } from '@/features/dashboard/business/api/customers.api';
import { buildWhatsAppPhoneDigits } from '@/features/dashboard/business/schemas/customers.schemas';
import { formatCurrency } from '@/lib/formatters';
import Button from '@/shared/components/Button';

interface PaymentModalProps {
  isOpen: boolean;
  customer: Customer | null;
  businessName?: string;
  onClose: () => void;
  onConfirmPayment: (data: {
    amount: number;
    paymentMethod: 'cash' | 'transfer';
    note?: string;
  }) => Promise<any>;
  isSaving: boolean;
}

const inputClass =
  'w-full rounded-2xl border border-primary/15 bg-background px-4 py-3.5 text-base font-normal text-primary placeholder:text-foreground/40 outline-none transition-colors duration-200 focus:border-[#4c83df] focus:ring-2 focus:ring-[#4c83df]/20';

function formatMoneyInput(digits: string): string {
  if (!digits) return '';
  const cleaned = digits.replace(/^0+(?=\d)/, '');
  if (!cleaned) return '0';
  return cleaned.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export default function PaymentModal({
  isOpen,
  customer,
  businessName,
  onClose,
  onConfirmPayment,
  isSaving,
}: PaymentModalProps) {
  const [mounted, setMounted] = useState(false);
  const [amountDigits, setAmountDigits] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'transfer'>('cash');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [lastReceipt, setLastReceipt] = useState<{
    customerName: string;
    phone: string;
    paidAmount: number;
    newBalance: number;
    date: string;
  } | null>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!customer) return;
    setAmountDigits(String(Math.round(customer.totalDebt)));
    setPaymentMethod('cash');
    setNote('');
    setError(null);
    setLastReceipt(null);
  }, [customer, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !customer || !mounted) return null;

  const parsedAmount = amountDigits ? Number.parseInt(amountDigits, 10) : 0;

  const handleAmountChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
    setAmountDigits(digits);
    if (error) setError(null);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Ingresa un monto válido mayor a 0.');
      return;
    }
    if (parsedAmount > customer.totalDebt) {
      setError(`El monto no puede superar la deuda actual (${formatCurrency(customer.totalDebt)}).`);
      return;
    }

    const result = await onConfirmPayment({
      amount: parsedAmount,
      paymentMethod,
      note: note.trim() || undefined,
    });

    if (!result.success) {
      setError(result.error || 'Error al registrar el abono.');
      return;
    }

    setLastReceipt({
      customerName: customer.name,
      phone: customer.phone,
      paidAmount: parsedAmount,
      newBalance: Math.max(0, customer.totalDebt - parsedAmount),
      date: new Date().toLocaleDateString('es-CO', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }),
    });
  };

  const handleSendWhatsAppReceipt = () => {
    if (!lastReceipt) return;
    const waPhone = buildWhatsAppPhoneDigits(lastReceipt.phone);
    if (!waPhone) return;
    const storeLabel = businessName?.trim() || 'nuestra tienda';
    const text = encodeURIComponent(
      `¡Hola ${lastReceipt.customerName}! Confirmamos tu abono de ${formatCurrency(lastReceipt.paidAmount)} en ${storeLabel}, recibido el ${lastReceipt.date}.\n\nTu nuevo saldo pendiente es: ${formatCurrency(lastReceipt.newBalance)}.\n\n¡Gracias por tu pago!`
    );
    window.open(`https://wa.me/${waPhone}?text=${text}`, '_blank');
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-150 flex items-center justify-center p-4 sm:p-6">
      <div
        onClick={onClose}
        aria-hidden="true"
        className="absolute inset-0 bg-[#1e1b17]/30 backdrop-blur-sm animate-in fade-in duration-200"
      />

      <section
        role="dialog"
        aria-modal="true"
        aria-label="Registrar abono"
        className="relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-[2rem] border border-primary/10 bg-[#f8f7f3] text-primary shadow-2xl animate-in fade-in zoom-in-95 duration-200 sm:max-w-xl"
      >
        <header className="flex items-start justify-between gap-4 px-6 pb-4 pt-6 sm:px-8 sm:pt-7">
          <div>
            <h2 className="text-2xl font-semibold leading-tight tracking-[-0.03em] text-primary sm:text-3xl">
              {lastReceipt ? 'Abono registrado.' : 'Registrar abono.'}
            </h2>
            <p className="mt-1 text-sm font-medium text-foreground/60 sm:text-base">
              {customer.name}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar registro de abono"
            className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-primary/75 transition-colors hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <XIcon size={20} weight="regular" aria-hidden="true" />
          </button>
        </header>

        {lastReceipt ? (
          <>
            <div className="flex-1 space-y-5 overflow-y-auto px-6 pb-6 sm:px-8">
              <div className="rounded-3xl border border-primary/[0.06] bg-background p-6 text-center shadow-[0_14px_38px_rgba(9,9,11,0.06)]">
                <CheckCircleIcon
                  size={40}
                  weight="fill"
                  aria-hidden="true"
                  className="mx-auto text-emerald-600"
                />
                <p className="mt-3 text-sm font-medium text-foreground/60 sm:text-base">
                  Se acreditó{' '}
                  <span className="font-semibold text-primary tabular-nums">
                    {formatCurrency(lastReceipt.paidAmount)}
                  </span>{' '}
                  a la cuenta de {lastReceipt.customerName}.
                </p>
                <p className="mt-4 text-xs font-medium text-foreground/55">Nuevo saldo pendiente</p>
                <p className="mt-1 text-3xl font-semibold leading-none tracking-tight text-emerald-600 tabular-nums sm:text-4xl">
                  {formatCurrency(lastReceipt.newBalance)}
                </p>
              </div>
            </div>

            <footer className="flex flex-col-reverse gap-2.5 border-t border-primary/10 px-6 py-5 sm:flex-row sm:items-center sm:justify-end sm:gap-3 sm:px-8">
              <Button
                type="button"
                variant="outline"
                shape="pill"
                size="lg"
                onClick={onClose}
                className="w-full sm:w-auto"
              >
                Cerrar
              </Button>
              <button
                type="button"
                onClick={handleSendWhatsAppReceipt}
                className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 text-base font-medium text-white transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 sm:w-auto"
              >
                <WhatsappLogoIcon size={20} weight="fill" aria-hidden="true" />
                Enviar recibo por WhatsApp
              </button>
            </footer>
          </>
        ) : (
          <>
            <form
              onSubmit={handleSubmit}
              className="custom-scrollbar flex-1 space-y-6 overflow-y-auto px-6 pb-6 sm:px-8"
            >
              <div className="rounded-3xl border border-primary/[0.06] bg-background px-6 py-5 text-center shadow-[0_14px_38px_rgba(9,9,11,0.06)]">
                <span className="block text-sm font-medium text-foreground/55">
                  Saldo pendiente
                </span>
                <span className="mt-1.5 block text-4xl font-semibold leading-none tracking-tight text-primary tabular-nums sm:text-[2.75rem]">
                  {formatCurrency(customer.totalDebt)}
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

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <label
                    htmlFor="payment-amount"
                    className="block text-base font-semibold leading-snug tracking-[-0.02em] text-primary"
                  >
                    Monto a abonar
                  </label>
                  <button
                    type="button"
                    onClick={() => setAmountDigits(String(Math.round(customer.totalDebt)))}
                    className="cursor-pointer rounded-full px-3 py-1 text-xs font-semibold text-[#4c83df] transition-colors hover:bg-[#4c83df]/10"
                  >
                    Pagar todo
                  </button>
                </div>

                <div className="group relative">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base font-medium text-foreground/45 transition-colors group-focus-within:text-primary"
                  >
                    $
                  </span>
                  <input
                    id="payment-amount"
                    type="text"
                    inputMode="numeric"
                    value={formatMoneyInput(amountDigits)}
                    onChange={(event) => handleAmountChange(event.target.value)}
                    placeholder="0"
                    className={`${inputClass} pl-9 tabular-nums`}
                  />
                </div>
              </div>

              <div className="space-y-2.5" role="group" aria-labelledby="payment-method-label">
                <span id="payment-method-label" className="block text-base font-semibold leading-snug tracking-[-0.02em] text-primary">
                  Método de ingreso
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cash')}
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
                    onClick={() => setPaymentMethod('transfer')}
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
                    Transferencia
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="payment-note"
                  className="block text-base font-semibold leading-snug tracking-[-0.02em] text-primary"
                >
                  Nota <span className="font-normal text-foreground/50">(opcional)</span>
                </label>
                <input
                  id="payment-note"
                  type="text"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Ej: Dejó el pago con el hermano..."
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
                disabled={isSaving}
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
                disabled={isSaving || parsedAmount <= 0}
                className="w-full sm:w-auto"
              >
                {isSaving ? (
                  <SpinnerGapIcon size={16} className="animate-spin" aria-hidden="true" />
                ) : (
                  `Confirmar · ${formatCurrency(parsedAmount)}`
                )}
              </Button>
            </footer>
          </>
        )}
      </section>
    </div>,
    document.body
  );
}
