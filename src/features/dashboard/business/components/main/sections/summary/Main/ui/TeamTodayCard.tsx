'use client';

import Link from 'next/link';
import { UsersThreeIcon, ArrowRightIcon } from '@phosphor-icons/react';
import { formatCurrency } from '@/lib/formatters';
import { TeamTodayMember } from '@/features/dashboard/business/api/dashboard.api';

interface TeamTodayCardProps {
  members: TeamTodayMember[];
}

export default function TeamTodayCard({ members }: TeamTodayCardProps) {
  return (
    <article className="rounded-3xl md:rounded-4xl border border-primary/10 bg-background/80 shadow-sm p-4 sm:p-6 flex flex-col justify-between gap-4">
      <div>
        <header className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 flex items-center justify-center shrink-0 text-primary">
              <UsersThreeIcon size={24} weight="fill" aria-hidden="true" />
            </div>
            <hgroup>
              <h3 className="text-xl tracking-tight leading-tight font-bold">
                Movimientos del equipo hoy
              </h3>
              <p className="text-sm font-normal leading-relaxed text-foreground/75">
                Quién vendió y quién recibió abonos en la jornada
              </p>
            </hgroup>
          </div>
        </header>

        {members.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm font-medium leading-relaxed text-foreground/55">
              Todavía no se han registrado ventas ni abonos hoy.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col divide-y divide-primary/10">
            {members.map((member) => {
              const roleLabel = member.role === 'admin' ? 'Dueño' : 'Vendedor';
              return (
                <li
                  key={member.userId}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-base font-semibold text-primary truncate">
                        {member.name}
                      </p>
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-primary/5 text-primary/70 shrink-0">
                        {roleLabel}
                      </span>
                    </div>
                    <p className="text-sm text-foreground/60">
                      {member.ordersCount} {member.ordersCount === 1 ? 'venta' : 'ventas'}
                      {member.paymentsCount > 0 &&
                        ` · ${member.paymentsCount} ${member.paymentsCount === 1 ? 'abono' : 'abonos'} (${formatCurrency(member.paymentsTotal)})`}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-base font-bold text-primary tabular-nums">
                      {formatCurrency(member.salesTotal)}
                    </p>
                    {member.debtTotal > 0 && (
                      <p className="text-xs font-medium text-amber-600 tabular-nums">
                        Fiado: {formatCurrency(member.debtTotal)}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <footer className="pt-3 border-t border-primary/10 flex items-center justify-between gap-2">
        <Link
          href="/dashboard/business/sales"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline underline-offset-4"
        >
          <span>Ir a registrar una venta</span>
          <ArrowRightIcon size={15} weight="bold" aria-hidden="true" />
        </Link>
        <Link
          href="/dashboard/business/team"
          className="text-sm font-medium text-foreground/60 hover:text-primary transition-colors"
        >
          Ver equipo
        </Link>
      </footer>
    </article>
  );
}
