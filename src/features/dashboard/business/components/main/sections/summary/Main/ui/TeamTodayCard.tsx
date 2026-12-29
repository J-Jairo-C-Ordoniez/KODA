'use client';

import Link from 'next/link';
import {
  UsersThreeIcon,
  ArrowUpRightIcon,
  UserCircleIcon,
} from '@phosphor-icons/react';
import { formatCurrency } from '@/lib/formatters';
import { TeamTodayMember } from '@/features/dashboard/business/api/dashboard.api';
import UserAvatar from '@/shared/components/UserAvatar';

interface TeamTodayCardProps {
  members: TeamTodayMember[];
}

export default function TeamTodayCard({ members }: TeamTodayCardProps) {
  return (
    <article className="flex flex-col justify-between gap-6 rounded-3xl border border-primary/[0.06] bg-background p-6 shadow-[0_14px_38px_rgba(9,9,11,0.06)] transition-shadow duration-200 hover:shadow-[0_18px_46px_rgba(9,9,11,0.09)]">
      <div>
        <header className="mb-6 flex items-start gap-3 @md:mb-8">
          <UsersThreeIcon
            size={28}
            weight="regular"
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-primary"
          />

          <div>
            <h3 className="text-base font-semibold leading-snug tracking-[-0.02em] text-primary sm:text-lg">
              Tu equipo hoy.
            </h3>
            <p className="mt-0.5 text-xs font-medium text-foreground/55 sm:text-sm">
              Ventas y abonos registrados en la jornada.
            </p>
          </div>
        </header>

        {members.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-foreground/60">
              Aún no hay movimientos de tu equipo hoy.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col divide-y divide-primary/8">
            {members.map((member) => {
              const isUnassigned = member.userId === '__unassigned__';
              const roleLabel = isUnassigned
                ? 'Sin asignar'
                : member.role === 'admin'
                  ? 'Dueño'
                  : 'Vendedor';

              const activitySummary = isUnassigned
                ? `${member.paymentsCount} ${member.paymentsCount === 1 ? 'abono' : 'abonos'} (${formatCurrency(member.paymentsTotal)})`
                : `${member.ordersCount} ${member.ordersCount === 1 ? 'venta' : 'ventas'}${
                    member.paymentsCount > 0
                      ? ` · ${member.paymentsCount} ${member.paymentsCount === 1 ? 'abono' : 'abonos'} (${formatCurrency(member.paymentsTotal)})`
                      : ''
                  }`;

              return (
                <li
                  key={member.userId}
                  className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 @md:flex-row @md:items-center @md:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3 @md:gap-3.5">
                    {isUnassigned ? (
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/7 text-primary/60">
                        <UserCircleIcon size={24} weight="regular" aria-hidden="true" />
                      </span>
                    ) : (
                      <UserAvatar
                        name={member.email || member.name}
                        src={member.avatar}
                        size={40}
                        shape="circle"
                        interactive={false}
                      />
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 @md:justify-start">
                        <p className="truncate text-sm font-semibold text-primary sm:text-base">
                          {member.name}
                        </p>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            isUnassigned
                              ? 'bg-amber-500/12 text-amber-700'
                              : 'bg-primary/7 text-foreground/65'
                          }`}
                        >
                          {roleLabel}
                        </span>
                      </div>
                      <p className="mt-0.5 hidden truncate text-sm leading-relaxed text-foreground/60 @md:block">
                        {activitySummary}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-end justify-between gap-3 @md:block @md:shrink-0 @md:text-right">
                    <p className="min-w-0 text-xs leading-relaxed text-foreground/60 @md:hidden">
                      {activitySummary}
                    </p>
                    <div className="shrink-0 text-right">
                      <p className="text-lg font-semibold leading-none tracking-tight text-primary tabular-nums sm:text-xl">
                        {formatCurrency(isUnassigned ? member.paymentsTotal : member.salesTotal)}
                      </p>
                      {member.debtTotal > 0 && (
                        <p className="mt-1.5 text-xs font-medium text-amber-600 tabular-nums sm:text-sm">
                          Fiado: {formatCurrency(member.debtTotal)}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <footer className="flex items-center justify-end border-t border-primary/8 pt-3.5">
        <Link
          href="/dashboard/business/team"
          aria-label="Ver equipo"
          title="Ver equipo"
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/7 text-primary/75 transition-colors hover:bg-primary/12 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <ArrowUpRightIcon size={15} weight="bold" aria-hidden="true" />
        </Link>
      </footer>
    </article>
  );
}
