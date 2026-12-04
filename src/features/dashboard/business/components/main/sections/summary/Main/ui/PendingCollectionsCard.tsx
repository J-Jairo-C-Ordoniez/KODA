import Link from 'next/link';
import { WalletIcon, WhatsappLogoIcon, ArrowRightIcon } from '@phosphor-icons/react';
import { formatCurrency } from '@/lib/formatters';
import { Debtor } from '@/features/dashboard/business/api/dashboard.api';

interface PendingCollectionsCardProps {
  debtors: Debtor[];
}

function buildWhatsAppReminderUrl(debtor: Debtor): string | null {
  if (!debtor.phone) return null;
  const digits = debtor.phone.replace(/\D/g, '');
  if (!digits) return null;

  const normalized = digits.length === 10 ? `57${digits}` : digits;
  const message = `Hola ${debtor.name}, te saludamos de la tienda para recordarte amablemente tu saldo pendiente de ${formatCurrency(debtor.totalDebt)}.`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export default function PendingCollectionsCard({ debtors }: PendingCollectionsCardProps) {
  return (
    <section
      className="rounded-3xl md:rounded-4xl border border-primary/10 bg-background/80 shadow-sm p-4 sm:p-6 flex flex-col justify-between gap-4"
      aria-labelledby="collections-title"
    >
      <div>
        <header className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 flex items-center justify-center shrink-0 text-amber-500">
            <WalletIcon size={24} weight="fill" aria-hidden="true" />
          </div>
          <div>
            <h3
              id="collections-title"
              className="text-base sm:text-lg font-bold leading-tight text-primary"
            >
              Clientes por cobrar
            </h3>
            <p className="text-sm font-normal text-foreground/65">
              Los 5 saldos pendientes más altos
            </p>
          </div>
        </header>

        {debtors.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm font-medium leading-relaxed text-foreground/55">
              ¡Al día! Ningún cliente tiene saldo pendiente en este momento.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col divide-y divide-primary/10">
            {debtors.map((debtor) => {
              const whatsappUrl = buildWhatsAppReminderUrl(debtor);

              return (
                <li
                  key={debtor.id}
                  className="group flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <p className="text-base font-semibold leading-snug text-primary truncate">
                      {debtor.name}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-medium text-foreground/55">
                        {debtor.daysPending === 0
                          ? 'Fiado hoy'
                          : `Hace ${debtor.daysPending} ${debtor.daysPending === 1 ? 'día' : 'días'}`}
                      </span>

                      {debtor.isOverdue && (
                        <span className="inline-flex gap-1.5 items-center text-red-500 font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500" aria-hidden="true" />
                          Vencida (+30 días)
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-base font-bold text-primary tabular-nums">
                      {formatCurrency(debtor.totalDebt)}
                    </span>

                    {whatsappUrl && (
                      <Link
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 transition-all duration-200"
                        aria-label={`Enviar recordatorio por WhatsApp a ${debtor.name}`}
                        title="Enviar recordatorio por WhatsApp"
                      >
                        <WhatsappLogoIcon size={22} weight="fill" />
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <footer className="pt-3 border-t border-primary/10">
        <Link
          href="/dashboard/business/customers"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline underline-offset-4"
        >
          <span>Ver todos los clientes y registrar abonos</span>
          <ArrowRightIcon size={15} weight="bold" aria-hidden="true" />
        </Link>
      </footer>
    </section>
  );
}
