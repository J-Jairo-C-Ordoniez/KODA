'use client';

import { useEffect } from 'react';
import { CheckCircleIcon, WhatsappLogoIcon, XIcon } from '@phosphor-icons/react';
import { formatCurrency } from '@/lib/formatters';
import Button from '@/shared/components/Button';

export interface SaleReceiptData {
  saleId: string;
  paymentMethod: 'cash' | 'transfer' | 'debt';
  customerName?: string;
  customerPhone?: string;
  subtotal: number;
  discountTotal: number;
  total: number;
  notes?: string;
  items: Array<{
    name: string;
    quantity: number;
    unitPrice: number;
    finalPrice: number;
  }>;
  createdAt: string;
}

const METHOD_LABELS: Record<SaleReceiptData['paymentMethod'], string> = {
  cash: 'Efectivo',
  transfer: 'Transferencia',
  debt: 'Fiado (Crédito)',
};

function buildWhatsAppReceiptUrl(receipt: SaleReceiptData): string {
  const lines = [
    '*Comprobante de venta*',
    `Ref: ${receipt.saleId.slice(-6).toUpperCase()}`,
    `Pago: ${METHOD_LABELS[receipt.paymentMethod]}`,
    ...(receipt.customerName ? [`Cliente: ${receipt.customerName}`] : []),
    '',
    ...receipt.items.map(
      (i) => `• ${i.quantity}x ${i.name} — ${formatCurrency(i.finalPrice * i.quantity)}`
    ),
    '',
    ...(receipt.discountTotal > 0
      ? [
          `Subtotal: ${formatCurrency(receipt.subtotal)}`,
          `Descuentos: -${formatCurrency(receipt.discountTotal)}`,
        ]
      : []),
    `*Total: ${formatCurrency(receipt.total)}*`,
    ...(receipt.notes ? [`Nota: ${receipt.notes}`] : []),
    '',
    '¡Gracias por tu compra!',
  ];

  const encoded = encodeURIComponent(lines.join('\n'));
  const digits = receipt.customerPhone?.replace(/\D/g, '') ?? '';
  if (digits) {
    const normalized = digits.length === 10 ? `57${digits}` : digits;
    return `https://wa.me/${normalized}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}

interface SaleReceiptModalProps {
  receipt: SaleReceiptData | null;
  onClose: () => void;
}

export default function SaleReceiptModal({ receipt, onClose }: SaleReceiptModalProps) {
  useEffect(() => {
    if (!receipt) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [receipt, onClose]);

  if (!receipt) return null;

  const whatsappUrl = buildWhatsAppReceiptUrl(receipt);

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
        aria-label="Comprobante de venta"
        className="relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-[2rem] border border-primary/10 bg-[#f8f7f3] text-primary shadow-2xl animate-in fade-in zoom-in-95 duration-200 sm:max-w-xl"
      >
        <header className="flex items-start justify-between gap-4 px-6 pb-4 pt-6 sm:px-8 sm:pt-7">
          <div className="flex items-start gap-3">
            <CheckCircleIcon
              size={30}
              weight="fill"
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-emerald-600"
            />
            <div>
              <h2 className="text-2xl font-semibold leading-tight tracking-[-0.03em] text-primary sm:text-3xl">
                Venta registrada.
              </h2>
              <p className="mt-1 text-sm font-medium text-foreground/60 sm:text-base tabular-nums">
                Ref. {receipt.saleId.slice(-6).toUpperCase()} · {METHOD_LABELS[receipt.paymentMethod]}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar comprobante"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-primary/75 transition-colors hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
          >
            <XIcon size={20} weight="regular" aria-hidden="true" />
          </button>
        </header>

        <div className="custom-scrollbar flex-1 space-y-5 overflow-y-auto px-6 pb-6 sm:px-8">
          <div className="rounded-3xl border border-primary/[0.06] bg-background p-6 shadow-[0_14px_38px_rgba(9,9,11,0.06)]">
            {receipt.customerName && (
              <div className="mb-4 flex items-center justify-between gap-2 border-b border-primary/8 pb-4 text-sm sm:text-base">
                <span className="font-medium text-foreground/55">Cliente</span>
                <span className="truncate font-semibold text-primary">
                  {receipt.customerName}
                </span>
              </div>
            )}

            <ul className="divide-y divide-primary/8 text-sm sm:text-base">
              {receipt.items.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-primary">{item.name}</p>
                    <p className="mt-0.5 text-xs font-medium text-foreground/55 sm:text-sm tabular-nums">
                      {item.quantity} × {formatCurrency(item.finalPrice)}
                    </p>
                  </div>
                  <span className="shrink-0 font-semibold text-primary tabular-nums">
                    {formatCurrency(item.finalPrice * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2 border-t border-primary/8 pt-4 text-sm sm:text-base">
              {receipt.discountTotal > 0 && (
                <>
                  <div className="flex justify-between text-foreground/60">
                    <span>Subtotal</span>
                    <span className="font-medium tabular-nums">
                      {formatCurrency(receipt.subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between font-medium text-emerald-600">
                    <span>Descuentos</span>
                    <span className="tabular-nums">-{formatCurrency(receipt.discountTotal)}</span>
                  </div>
                </>
              )}

              <div className="flex items-baseline justify-between pt-2">
                <span className="text-base font-semibold tracking-[-0.02em] text-primary sm:text-lg">
                  Total cobrado
                </span>
                <span className="text-2xl font-semibold leading-none tracking-tight text-primary tabular-nums sm:text-3xl">
                  {formatCurrency(receipt.total)}
                </span>
              </div>
            </div>
          </div>

          {receipt.notes && (
            <div className="rounded-2xl border border-primary/10 bg-background px-4 py-3 text-sm text-foreground/70">
              <span className="font-semibold text-primary">Nota: </span>
              {receipt.notes}
            </div>
          )}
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
            Nueva venta
          </Button>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 text-base font-medium text-white transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 sm:w-auto"
          >
            <WhatsappLogoIcon size={20} weight="fill" aria-hidden="true" />
            Compartir por WhatsApp
          </a>
        </footer>
      </section>
    </div>
  );
}
