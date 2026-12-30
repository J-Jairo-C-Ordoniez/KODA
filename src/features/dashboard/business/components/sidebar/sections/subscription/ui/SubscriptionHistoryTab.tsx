"use client";

import { ReceiptIcon } from "@phosphor-icons/react";
import { formatCurrency } from "@/lib/formatters";
import AccountSectionHeader from "@/features/dashboard/business/components/sidebar/ui/AccountSectionHeader";
import type { SubscriptionTransactionData } from "@/features/dashboard/business/api/subscription.api";

const METHOD_LABELS: Record<string, string> = {
  cash: "Efectivo",
  transfer: "Transferencia",
  online: "En línea",
  debt: "Crédito",
};

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-CO", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

interface SubscriptionHistoryTabProps {
  transactions: SubscriptionTransactionData[];
}

export default function SubscriptionHistoryTab({
  transactions,
}: SubscriptionHistoryTabProps) {
  const countLabel =
    transactions.length === 1
      ? "1 pago registrado en tu cuenta."
      : `${transactions.length} pagos registrados en tu cuenta.`;

  return (
    <div className="space-y-6 pb-4">
      <AccountSectionHeader
        title="Historial."
        description="Tus pagos, siempre claros."
      />

      <section
        aria-labelledby="subscription-history-title"
        className="space-y-5 border-t border-primary/10 pt-7"
      >
        <header className="flex items-start gap-3">
          <ReceiptIcon
            size={24}
            weight="regular"
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-primary"
          />
          <div className="min-w-0">
            <h4
              id="subscription-history-title"
              className="text-base font-semibold leading-snug tracking-[-0.02em] text-primary sm:text-lg"
            >
              Pagos registrados
            </h4>
            <p className="mt-0.5 text-xs font-medium text-foreground/55 sm:text-sm">
              {transactions.length > 0
                ? countLabel
                : "Movimientos y comprobantes asociados a tu suscripción."}
            </p>
          </div>
        </header>

        {transactions.length === 0 ? (
          <div className="space-y-2 rounded-2xl border border-dashed border-primary/15 bg-background/60 px-6 py-14 text-center">
            <ReceiptIcon
              size={28}
              weight="regular"
              aria-hidden="true"
              className="mx-auto text-primary/35"
            />
            <p className="text-sm font-semibold text-primary sm:text-base">
              Sin pagos registrados
            </p>
            <p className="text-xs font-medium text-foreground/55 sm:text-sm">
              Cuando se registre un pago de tu suscripción aparecerá aquí.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-primary/10 overflow-hidden rounded-2xl border border-primary/15 bg-background">
            {transactions.map((tx) => (
              <li
                key={tx.transactionId}
                className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-primary/[0.02]"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/[0.04] text-primary/70">
                    <ReceiptIcon size={20} weight="regular" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-primary sm:text-base">
                      {METHOD_LABELS[tx.paymentMethod] ?? tx.paymentMethod}
                      {tx.reference ? ` · Ref. ${tx.reference}` : ""}
                    </p>
                    <p className="text-xs font-medium text-foreground/55 sm:text-sm">
                      {formatDate(tx.paymentDate)}
                    </p>
                  </div>
                </div>

                <span className="shrink-0 text-sm font-semibold text-primary tabular-nums sm:text-base">
                  {formatCurrency(tx.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
