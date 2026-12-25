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
        <header className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 flex items-center justify-center shrink-0 text-amber-500">
            <WalletIcon size={24} weight="fill" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="collections-title"
              className="text-base sm:text-md font-bold leading-relaxed text-foreground/75"
            >
              Cuentas por Cobrar
            </h2>
            <p className="text-sm font-medium leading-relaxed text-foreground/50">
              Los 5 saldos pendientes más altos
            </p>
          </div>
        </header>

        {debtors.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm font-medium leading-relaxed text-foreground/50">
              No hay cuentas pendientes.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col divide-y divide-primary/10">
            {debtors.map((debtor) => {
              const whatsappUrl = buildWhatsAppReminderUrl(debtor);
              return (
                <li
                  key={debtor.id}
                  className="group flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <p className="text-base sm:text-md font-medium leading-relaxed text-foreground/75 truncate">
                      {debtor.name}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-medium leading-relaxed text-foreground/50">
                        {debtor.daysPending === 0
                          ? 'Saldo de hoy'
                          : `Saldo más antiguo: hace ${debtor.daysPending} ${debtor.daysPending === 1 ? 'día' : 'días'}`}
                      </span>

                      {debtor.isOverdue && (
                        <span className="flex gap-2 items-center text-red-400 font-semibold">
                          <span className="w-1 h-1 rounded-full bg-red-400" aria-hidden="true"></span>
                          {debtor.overdueAmount > 0 && debtor.overdueAmount < debtor.totalDebt
                            ? `Vencido ${formatCurrency(debtor.overdueAmount)} (+30d)`
                            : 'Vencida (+30 días)'}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-base font-bold leading-relaxed text-foreground/75 tabular-nums">
                      {formatCurrency(debtor.totalDebt)}
                    </span>

                    {whatsappUrl && (
                      <Link
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg text-emerald-500 hover:text-emerald-600 hover:bg-emerald-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 transition-all duration-200"
                        aria-label={`Enviar mensaje de WhatsApp a ${debtor.name}`}
                        title="Contactar por WhatsApp"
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
