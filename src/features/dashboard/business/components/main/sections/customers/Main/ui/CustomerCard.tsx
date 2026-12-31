'use client';

import {
  PencilSimpleIcon,
  PhoneIcon,
  TrashIcon,
  WarningCircleIcon,
  WhatsappLogoIcon,
} from '@phosphor-icons/react';
import Link from 'next/link';
import { Customer } from '@/features/dashboard/business/api/customers.api';
import { buildWhatsAppPhoneDigits } from '@/features/dashboard/business/schemas/customers.schemas';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/shared/utils/cn';
import Button from '@/shared/components/Button';
import UserAvatar from '@/shared/components/UserAvatar';

interface CustomerCardProps {
  customer: Customer;
  businessName?: string;
  onOpenPayment: (customer: Customer) => void;
  onOpenHistory: (customer: Customer) => void;
  onEdit?: (customer: Customer) => void;
  onDelete?: (customerId: string) => void;
  canEdit?: boolean;
  canDelete?: boolean;
}

export default function CustomerCard({
  customer,
  businessName,
  onOpenPayment,
  onOpenHistory,
  onEdit,
  onDelete,
  canEdit = true,
  canDelete = true,
}: CustomerCardProps) {
  const hasDebt = customer.totalDebt > 0;
  const isOverdue = hasDebt && Boolean(customer.isOverdue);
  const storeLabel = businessName?.trim() || 'nuestra tienda';
  const waPhone = buildWhatsAppPhoneDigits(customer.phone);
  const message = encodeURIComponent(
    `Hola ${customer.name}, te escribimos de ${storeLabel}. Te recordamos amablemente tu saldo pendiente de ${formatCurrency(customer.totalDebt)}. ¡Muchas gracias!`
  );

  return (
    <article
      className="group flex flex-col justify-between gap-6 rounded-3xl border border-primary/[0.06] bg-background p-6 shadow-[0_14px_38px_rgba(9,9,11,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_46px_rgba(9,9,11,0.09)]"
    >
      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <UserAvatar
            name={customer.name}
            size={44}
            shape="circle"
            interactive={false}
          />
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold leading-snug tracking-[-0.02em] text-primary sm:text-lg">
              {customer.name}
            </h3>
            <Link
              href={`tel:${customer.phone.replace(/[\s()-]/g, '')}`}
              onClick={(event) => event.stopPropagation()}
              className="mt-0.5 inline-flex w-fit items-center gap-1.5 text-sm leading-relaxed text-foreground/60 transition-colors hover:text-primary tabular-nums"
            >
              <PhoneIcon size={15} weight="regular" aria-hidden="true" />
              <span>{customer.phone}</span>
            </Link>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1">
          {isOverdue ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/12 px-2.5 py-0.5 text-xs font-semibold text-red-600 sm:text-sm">
              <WarningCircleIcon size={14} weight="fill" aria-hidden="true" className="shrink-0" />
              Vencida
            </span>
          ) : hasDebt ? (
            <span className="text-xs font-medium text-amber-600 sm:text-sm">
              Con deuda
            </span>
          ) : (
            <span className="text-xs font-medium text-emerald-600 sm:text-sm">
              Al día
            </span>
          )}
        </div>
      </header>

      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-foreground/55 sm:text-sm">
            Saldo pendiente
          </p>
          <p className="mt-1.5 text-3xl font-semibold leading-none tracking-tight text-primary tabular-nums">
            {formatCurrency(customer.totalDebt)}
          </p>
          {isOverdue &&
            customer.overdueAmount &&
            customer.overdueAmount > 0 &&
            customer.overdueAmount < customer.totalDebt && (
              <p className="mt-1.5 text-xs font-medium text-red-600 tabular-nums sm:text-sm">
                Vencido (+30d): {formatCurrency(customer.overdueAmount)}
              </p>
            )}
        </div>

        {hasDebt && waPhone && (
          <Link
            href={`https://wa.me/${waPhone}?text=${message}`}
            target="_blank"
            rel="noopener noreferrer"
            title="Enviar recordatorio de cobro por WhatsApp"
            aria-label={`Enviar recordatorio de cobro a ${customer.name} por WhatsApp`}
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-700 transition-colors hover:bg-emerald-500/18 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <WhatsappLogoIcon size={20} weight="fill" aria-hidden="true" />
          </Link>
        )}
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-primary/8 pt-4">
        <div className="flex min-w-0 items-center gap-2">
          {hasDebt && (
            <Button
              type="button"
              variant="dark"
              shape="pill"
              size="md"
              onClick={() => onOpenPayment(customer)}
            >
              Abonar
            </Button>
          )}
          <Button
            type="button"
            variant={hasDebt ? 'outline' : 'dark'}
            shape="pill"
            size="md"
            onClick={() => onOpenHistory(customer)}
          >
            Cuaderno
          </Button>
        </div>

        {(canEdit && onEdit) || (canDelete && onDelete) ? (
          <div className="flex shrink-0 items-center gap-1">
            {canEdit && onEdit && (
              <button
                type="button"
                onClick={() => onEdit(customer)}
                className="flex size-9 cursor-pointer items-center justify-center rounded-full text-foreground/50 transition-colors hover:bg-primary/7 hover:text-primary"
                title="Editar cliente"
                aria-label={`Editar a ${customer.name}`}
              >
                <PencilSimpleIcon size={18} weight="regular" aria-hidden="true" />
              </button>
            )}
            {canDelete && onDelete && (
              <button
                type="button"
                onClick={() => onDelete(customer.customerId)}
                disabled={hasDebt}
                className={cn(
                  'flex size-9 items-center justify-center rounded-full transition-colors',
                  hasDebt
                    ? 'cursor-not-allowed text-foreground/20'
                    : 'cursor-pointer text-foreground/50 hover:bg-red-500/10 hover:text-red-600'
                )}
                title={hasDebt ? 'No puedes eliminar un cliente con deuda' : 'Eliminar cliente'}
                aria-label={
                  hasDebt
                    ? `No puedes eliminar a ${customer.name} porque tiene deuda`
                    : `Eliminar a ${customer.name}`
                }
              >
                <TrashIcon size={18} weight="regular" aria-hidden="true" />
              </button>
            )}
          </div>
        ) : null}
      </footer>
    </article>
  );
}
