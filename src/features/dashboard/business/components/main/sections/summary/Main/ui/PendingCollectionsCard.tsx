import Link from 'next/link';
import { WalletIcon, WhatsappLogoIcon, ArrowUpRightIcon } from '@phosphor-icons/react';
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
      className="flex flex-col justify-between gap-6 rounded-3xl border border-primary/[0.06] bg-background p-6 shadow-[0_14px_38px_rgba(9,9,11,0.06)] transition-shadow duration-200 hover:shadow-[0_18px_46px_rgba(9,9,11,0.09)]"
      aria-labelledby="collections-title"
    >
      <div>
        <header className="mb-8 flex items-start gap-3">
          <WalletIcon
            size={28}
            weight="regular"
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-amber-600"
          />

          <div>
            <h2
              id="collections-title"
              className="text-base font-semibold leading-snug tracking-[-0.02em] text-amber-600 sm:text-lg"
            >
              Cuentas por cobrar.
            </h2>
            <p className="mt-0.5 text-xs font-medium text-foreground/55 sm:text-sm">
              Los 5 saldos pendientes más altos.
            </p>
          </div>
        </header>

        {debtors.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-foreground/60">
              No hay cuentas pendientes.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col divide-y divide-primary/8">
            {debtors.map((debtor) => {
              const whatsappUrl = buildWhatsAppReminderUrl(debtor);
              return (
                <li
                  key={debtor.id}
                  className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 @md:flex-row @md:items-center @md:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-primary sm:text-base">
                      {debtor.name}
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm">
                      <span className="text-foreground/60">
                        {debtor.daysPending === 0
                          ? 'Saldo de hoy'
                          : `Saldo más antiguo: hace ${debtor.daysPending} ${debtor.daysPending === 1 ? 'día' : 'días'}`}
                      </span>

                      {debtor.isOverdue && (
                        <span className="inline-flex items-center gap-1.5 font-medium text-red-600">
                          <span className="size-1 rounded-full bg-red-600" aria-hidden="true" />
                          {debtor.overdueAmount > 0 && debtor.overdueAmount < debtor.totalDebt
                            ? `Vencido ${formatCurrency(debtor.overdueAmount)} (+30d)`
                            : 'Vencida (+30 días)'}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-3 @md:justify-end">
                    <span className="text-lg font-semibold leading-none tracking-tight text-primary tabular-nums sm:text-xl">
                      {formatCurrency(debtor.totalDebt)}
                    </span>

                    {whatsappUrl && (
                      <Link
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-700 transition-colors hover:bg-emerald-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                        aria-label={`Enviar mensaje de WhatsApp a ${debtor.name}`}
                        title="Contactar por WhatsApp"
                      >
                        <WhatsappLogoIcon size={17} weight="regular" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <footer className="flex items-center justify-end border-t border-primary/8 pt-3.5">
        <Link
          href="/dashboard/business/customers"
          aria-label="Ver todos los clientes y registrar abonos"
          title="Ver todos los clientes y registrar abonos"
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/7 text-primary/75 transition-colors hover:bg-primary/12 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <ArrowUpRightIcon size={15} weight="bold" aria-hidden="true" />
        </Link>
      </footer>
    </section>
  );
}
