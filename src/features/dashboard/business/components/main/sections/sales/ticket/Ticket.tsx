'use client';

import Button from '@/shared/components/Button';
import TicketCard from '@/features/dashboard/business/components/main/sections/sales/ticket/ui/TicketCard';
import { ShoppingBagIcon, XIcon } from '@phosphor-icons/react';
import { formatCurrency } from '@/lib/formatters';
import type { SaleDiscountType } from '@/lib/saleDiscount';
import type { HydratedCartItem } from '@/features/dashboard/business/hooks/useSalesPOS';

interface ActiveCartTicketProps {
  items?: HydratedCartItem[];
  totalItems?: number;
  subtotal?: number;
  discountTotal?: number;
  total?: number;
  onUpdateQuantity: (variantId: string, quantity: number) => void;
  onUpdateDiscount?: (
    variantId: string,
    discountType: SaleDiscountType | null,
    discountValue: number | null,
  ) => void;
  onRemoveItem: (variantId: string) => void;
  onClearCart: () => void;
  onOpenCheckout: () => void;
  onClose?: () => void;
  embedded?: boolean;
}

export default function ActiveCartTicket({
  items = [],
  totalItems = 0,
  subtotal = 0,
  discountTotal = 0,
  total,
  onUpdateQuantity,
  onUpdateDiscount,
  onRemoveItem,
  onClearCart,
  onOpenCheckout,
  onClose,
  embedded = false,
}: ActiveCartTicketProps) {
  const finalTotal = total ?? Math.max(0, subtotal - discountTotal);

  return (
    <aside
      className={
        embedded
          ? 'flex h-full flex-col justify-between gap-6 bg-background p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-6 sm:pb-[max(1.5rem,env(safe-area-inset-bottom))]'
          : 'flex h-full flex-col justify-between gap-6 rounded-3xl border border-primary/[0.06] bg-background p-6 shadow-[0_14px_38px_rgba(9,9,11,0.06)]'
      }
    >
      <div>
        <header className="mb-5 flex items-start justify-between gap-3 border-b border-primary/8 pb-4">
          <div className="flex min-w-0 items-start gap-3">
            <ShoppingBagIcon
              size={28}
              weight="regular"
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-primary"
            />
            <div className="min-w-0">
              <h3 className="text-base font-semibold leading-snug tracking-[-0.02em] text-primary sm:text-lg">
                Ticket activo.
              </h3>
              <p className="mt-0.5 text-xs font-medium text-foreground/55 sm:text-sm">
                {totalItems} {totalItems === 1 ? 'item' : 'items'} en carrito
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                title="Vaciar carrito"
                className="rounded-full bg-primary/7 px-3 py-1.5 text-xs font-medium text-primary/75 transition-colors hover:bg-primary/12 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
              >
                Vaciar
              </button>
            )}
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar ticket"
                title="Cerrar ticket"
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/7 text-primary/75 transition-colors hover:bg-primary/12 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
              >
                <XIcon size={16} weight="bold" aria-hidden="true" />
              </button>
            )}
          </div>
        </header>

        {items.length === 0 ? (
          <div className="flex min-h-40 flex-col items-center justify-center py-8 text-center">
            <h4 className="text-base font-semibold tracking-[-0.02em] text-primary sm:text-lg">
              El carrito está vacío
            </h4>
            <p className="mt-1.5 max-w-xs text-sm font-normal leading-relaxed text-foreground/60">
              Haz clic en cualquier variante del catálogo para agregarla al ticket.
            </p>
          </div>
        ) : (
          <ul className="custom-scrollbar flex max-h-[24rem] flex-col divide-y divide-primary/8 overflow-y-auto pr-1">
            {items.map((item) => (
              <TicketCard
                key={item.variantId}
                item={item}
                onUpdateQuantity={onUpdateQuantity}
                onUpdateDiscount={onUpdateDiscount}
                onRemoveItem={onRemoveItem}
              />
            ))}
          </ul>
        )}
      </div>

      <footer className="space-y-5 border-t border-primary/8 pt-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm text-foreground/60">
            <span>Subtotal ({totalItems} {totalItems === 1 ? 'item' : 'items'})</span>
            <span className="font-medium tabular-nums">{formatCurrency(subtotal)}</span>
          </div>
          {discountTotal > 0 && (
            <div className="flex items-center justify-between text-sm font-medium text-emerald-600">
              <span>Descuentos</span>
              <span className="tabular-nums">-{formatCurrency(discountTotal)}</span>
            </div>
          )}
          <div className="flex items-baseline justify-between border-t border-primary/8 pt-3.5">
            <span className="text-base font-semibold tracking-[-0.02em] text-primary">
              Total a cobrar
            </span>
            <span className="text-2xl font-semibold leading-none tracking-tight text-primary tabular-nums">
              {formatCurrency(finalTotal)}
            </span>
          </div>
        </div>

        <Button
          type="button"
          variant="dark"
          shape="pill"
          size="lg"
          fullWidth
          onClick={onOpenCheckout}
          disabled={items.length === 0}
        >
          Cobrar · {formatCurrency(finalTotal)}
        </Button>
      </footer>
    </aside>
  );
}
