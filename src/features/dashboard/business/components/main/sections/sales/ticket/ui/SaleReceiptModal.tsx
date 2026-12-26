'use client';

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
  if (!receipt) return null;

  const whatsappUrl = buildWhatsAppReceiptUrl(receipt);

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-140 bg-black/20 backdrop-blur-[2px] transition-opacity"
      />
      <div className="fixed inset-0 z-150 flex items-center justify-center p-4">
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Comprobante de venta"
          className="flex w-full max-w-sm flex-col overflow-hidden rounded-3xl border border-primary/10 bg-background/95 shadow-2xl backdrop-blur-sm md:rounded-4xl"
        >
          <header className="flex items-center justify-between border-b border-primary/10 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <CheckCircleIcon size={24} weight="fill" className="text-emerald-600" />
              <div>
                <h3 className="text-base font-bold text-primary leading-tight">Venta registrada</h3>
                <p className="text-xs font-medium text-foreground/50">
                  Ref. {receipt.saleId.slice(-6).toUpperCase()} · {METHOD_LABELS[receipt.paymentMethod]}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar comprobante"
              className="rounded-xl p-2 text-primary/70 hover:bg-primary/5 hover:text-primary cursor-pointer"
            >
              <XIcon size={18} />
            </button>
          </header>

          <div className="space-y-4 p-5 max-h-[60vh] overflow-y-auto custom-scrollbar">
            {receipt.customerName && (
              <div className="rounded-2xl bg-primary/[0.03] px-3.5 py-2.5 text-sm">
                <span className="text-foreground/50">Cliente: </span>
                <span className="font-semibold text-primary">{receipt.customerName}</span>
              </div>
            )}

            <ul className="divide-y divide-primary/10 text-sm">
              {receipt.items.map((item, idx) => (
                <li key={idx} className="flex items-center justify-between gap-3 py-2">
                  <div className="min-w-0">
                    <p className="font-medium text-primary truncate">{item.name}</p>
                    <p className="text-xs text-foreground/50">
                      {item.quantity} × {formatCurrency(item.finalPrice)}
                    </p>
                  </div>
                  <span className="font-semibold text-primary tabular-nums shrink-0">
                    {formatCurrency(item.finalPrice * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="space-y-1.5 border-t border-primary/10 pt-3 text-sm">
              {receipt.discountTotal > 0 && (
                <>
                  <div className="flex justify-between text-foreground/55">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{formatCurrency(receipt.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>Descuentos</span>
                    <span className="tabular-nums">-{formatCurrency(receipt.discountTotal)}</span>
                  </div>
                </>
              )}
              <div className="flex justify-between text-base font-bold text-primary pt-1">
                <span>Total cobrado</span>
                <span className="tabular-nums">{formatCurrency(receipt.total)}</span>
              </div>
            </div>

            {receipt.notes && (
              <p className="rounded-2xl border border-primary/10 bg-primary/[0.02] px-3.5 py-2 text-xs text-foreground/65">
                <strong>Nota:</strong> {receipt.notes}
              </p>
            )}
          </div>

          <footer className="flex flex-col gap-2 border-t border-primary/10 p-4 sm:p-5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
            >
              <WhatsappLogoIcon size={19} weight="fill" />
              Compartir por WhatsApp
            </a>
            <Button variant="secondary" onClick={onClose} className="w-full">
              Nueva venta
            </Button>
          </footer>
        </div>
      </div>
    </>
  );
}
