"use client";

import { ReceiptIcon } from "@phosphor-icons/react";
import { formatCurrency } from "@/lib/formatters";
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
  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h3 className="text-2xl font-bold tracking-tight text-primary">Historial de pagos</h3>
        <p className="text-sm font-medium text-foreground/55">
          Registro de renovaciones y pagos aplicados a tu suscripción.
        </p>
      </header>

      {transactions.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-primary/15 py-14 px-6 text-center space-y-2">
          <ReceiptIcon size={28} className="mx-auto text-primary/35" />
          <p className="text-sm font-semibold text-primary">Sin pagos registrados</p>
          <p className="text-xs font-medium text-foreground/50">
            Cuando se registre un pago de tu suscripción aparecerá aquí.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-primary/10 rounded-3xl border border-primary/10 bg-background overflow-hidden">
          {transactions.map((tx) => (
            <li
              key={tx.transactionId}
              className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-primary/[0.02] transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-10 w-10 shrink-0 rounded-2xl bg-primary/5 flex items-center justify-center text-primary/70">
                  <ReceiptIcon size={20} weight="regular" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-primary truncate">
                    {METHOD_LABELS[tx.paymentMethod] ?? tx.paymentMethod}
                    {tx.reference ? ` · Ref. ${tx.reference}` : ""}
                  </p>
                  <p className="text-xs font-medium text-foreground/50">
                    {formatDate(tx.paymentDate)}
                  </p>
                </div>
              </div>

              <span className="text-base font-bold text-primary tabular-nums shrink-0">
                {formatCurrency(tx.amount)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
