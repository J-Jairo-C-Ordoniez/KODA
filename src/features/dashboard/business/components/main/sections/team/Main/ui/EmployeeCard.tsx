'use client';

import {
  EnvelopeSimpleIcon,
  PencilSimpleIcon,
  TrashIcon,
} from '@phosphor-icons/react';
import type { Employee } from '@/features/dashboard/business/api/team.api';
import { formatCurrency } from '@/lib/formatters';
import Button from '@/shared/components/Button';
import UserAvatar from '@/shared/components/UserAvatar';

interface EmployeeCardProps {
  employee: Employee;
  onOpenDrawer: (employee: Employee) => void;
  onEdit: (employee: Employee) => void;
  onDelete: (employeeId: string) => void;
}

export default function EmployeeCard({
  employee,
  onOpenDrawer,
  onEdit,
  onDelete,
}: EmployeeCardProps) {
  const totalAmount = employee.totalSalesAmount ?? 0;

  return (
    <article className="group flex flex-col justify-between gap-6 rounded-3xl border border-primary/[0.06] bg-background p-6 shadow-[0_14px_38px_rgba(9,9,11,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_46px_rgba(9,9,11,0.09)]">
      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <UserAvatar
            name={employee.email || employee.name}
            src={employee.avatar}
            size={44}
            shape="circle"
            interactive={false}
          />
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold leading-snug tracking-[-0.02em] text-primary sm:text-lg">
              {employee.name}
            </h3>
            <a
              href={`mailto:${employee.email}`}
              onClick={(event) => event.stopPropagation()}
              className="mt-0.5 inline-flex max-w-full items-center gap-1.5 text-sm leading-relaxed text-foreground/60 transition-colors hover:text-primary"
            >
              <EnvelopeSimpleIcon size={15} weight="regular" className="shrink-0" aria-hidden="true" />
              <span className="truncate">{employee.email}</span>
            </a>
          </div>
        </div>

        <span className="shrink-0 text-xs font-medium text-emerald-600 sm:text-sm">
          Activo
        </span>
      </header>

      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium text-foreground/55 sm:text-sm">Total ventas</p>
          <p className="mt-1.5 text-3xl font-semibold leading-none tracking-tight text-primary tabular-nums">
            {formatCurrency(totalAmount)}
          </p>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-xs font-medium text-foreground/55 sm:text-sm">Ventas</p>
          <p className="mt-1.5 text-2xl font-semibold leading-none tracking-tight text-primary tabular-nums">
            {employee._count.sales}
          </p>
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-primary/8 pt-4">
        <div className="flex min-w-0 items-center gap-2">
          <Button
            type="button"
            variant="dark"
            shape="pill"
            size="md"
            onClick={() => onOpenDrawer(employee)}
          >
            Detalles
          </Button>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(employee)}
            className="flex size-9 cursor-pointer items-center justify-center rounded-full text-foreground/50 transition-colors hover:bg-primary/7 hover:text-primary"
            title="Editar empleado"
            aria-label={`Editar a ${employee.name}`}
          >
            <PencilSimpleIcon size={18} weight="regular" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(employee.userId)}
            className="flex size-9 cursor-pointer items-center justify-center rounded-full text-foreground/50 transition-colors hover:bg-red-500/10 hover:text-red-600"
            title="Eliminar empleado"
            aria-label={`Eliminar a ${employee.name}`}
          >
            <TrashIcon size={18} weight="regular" aria-hidden="true" />
          </button>
        </div>
      </footer>
    </article>
  );
}
