'use client';

import {
  DotsThreeVerticalIcon,
  PauseIcon,
  PlayIcon,
} from '@phosphor-icons/react';
import { cn } from '@/shared/utils/cn';

interface Column {
  accessorKey: string;
  header: string;
}

interface Row {
  [key: string]: any;
}

interface TableProps {
  columns: Column[];
  data: Row[];
  isSearching: boolean;
  onStatusChange?: (tenantId: string, currentStatus: string) => void;
  onPaymentClick?: (row: any) => void;
}

const STATUS_META: Record<string, { label: string; className: string }> = {
  active: { label: 'Activo', className: 'bg-emerald-500/12 text-emerald-700' },
  noVerify: { label: 'Pendiente', className: 'bg-amber-500/12 text-amber-700' },
  pastDue: { label: 'Vencida', className: 'bg-amber-500/12 text-amber-700' },
  suspended: { label: 'Suspendido', className: 'bg-red-500/12 text-red-600' },
  mora: { label: 'En mora', className: 'bg-red-500/12 text-red-600' },
  canceled: { label: 'Cancelado', className: 'bg-primary/8 text-foreground/65' },
};

function formatDate(value?: string | null) {
  if (!value) return 'N/A';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function Table({
  columns,
  data,
  isSearching,
  onStatusChange,
  onPaymentClick,
}: TableProps) {
  return (
    <div
      className={cn(
        'w-full overflow-x-auto transition-opacity duration-200',
        isSearching ? 'pointer-events-none opacity-55' : 'opacity-100'
      )}
    >
      <table className="w-full border-separate border-spacing-y-3 text-left lg:border-collapse lg:border-spacing-y-0">
        <thead className="hidden lg:table-header-group">
          <tr className="border-b border-primary/10">
            {columns.map((column, index) => {
              const isLast = index === columns.length - 1;
              return (
                <th
                  key={column.accessorKey}
                  className={cn(
                    'py-3.5 text-xs font-semibold uppercase tracking-wider text-foreground/50',
                    index === 0 ? 'pl-2 pr-4' : isLast ? 'pl-4 pr-2 text-right' : 'px-4'
                  )}
                >
                  {column.header}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="flex flex-col gap-3 lg:table-row-group lg:divide-y lg:divide-primary/8">
          {data.length === 0 ? (
            <tr className="block lg:table-row">
              <td
                colSpan={columns.length}
                className="block rounded-2xl border border-dashed border-primary/15 bg-primary/[0.02] py-12 text-center text-sm font-medium text-foreground/55 lg:table-cell"
              >
                No se encontraron negocios.
              </td>
            </tr>
          ) : (
            data.map((row) => (
              <tr
                key={row.tenantId}
                className="flex flex-col rounded-2xl border border-primary/10 bg-background p-4 shadow-[0_6px_20px_rgba(9,9,11,0.04)] transition-colors hover:bg-primary/[0.015] lg:table-row lg:rounded-none lg:border-none lg:bg-transparent lg:p-0 lg:shadow-none"
              >
                {columns.map((column, index) => {
                  const isLast = index === columns.length - 1;
                  return (
                    <td
                      key={column.accessorKey}
                      className={cn(
                        'block border-b border-dashed border-primary/8 py-2.5 text-sm text-foreground/75 last:border-b-0 last:pb-0 first:pt-0 lg:table-cell lg:border-none lg:py-4',
                        index === 0 ? 'lg:pl-2 lg:pr-4' : isLast ? 'lg:pl-4 lg:pr-2 lg:text-right' : 'lg:px-4'
                      )}
                    >
                      <div
                        className={cn(
                          'flex items-center justify-between gap-3 lg:block',
                          isLast ? 'lg:text-right' : 'lg:text-left'
                        )}
                      >
                        <span className="text-xs font-semibold uppercase tracking-wider text-foreground/45 lg:hidden">
                          {column.header}
                        </span>
                        <div className={cn('text-right', isLast ? 'lg:text-right' : 'lg:text-left')}>
                          {(() => {
                            const value = row[column.accessorKey];

                            if (column.accessorKey === 'slug') {
                              return (
                                <span className="font-mono text-xs font-medium text-foreground/65">
                                  /{value}
                                </span>
                              );
                            }

                            if (column.accessorKey === 'businessName') {
                              return (
                                <span className="font-semibold text-primary">
                                  {value}
                                </span>
                              );
                            }

                            if (column.accessorKey === 'plan') {
                              return (
                                <span className="font-medium capitalize text-primary/85">
                                  {row.subscription?.plan?.name || row.plan?.name || 'Sin plan'}
                                </span>
                              );
                            }

                            if (column.accessorKey === 'status') {
                              const meta = STATUS_META[row.status] ?? {
                                label: String(row.status || 'N/A'),
                                className: 'bg-primary/6 text-foreground/65',
                              };
                              return (
                                <span
                                  className={cn(
                                    'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold',
                                    meta.className
                                  )}
                                >
                                  {meta.label}
                                </span>
                              );
                            }

                            if (column.accessorKey === 'registeredAt') {
                              return (
                                <span className="tabular-nums text-foreground/70">
                                  {formatDate(row.createdAt)}
                                </span>
                              );
                            }

                            if (column.accessorKey === 'endDate') {
                              return (
                                <span className="tabular-nums text-foreground/70">
                                  {formatDate(row.endDate)}
                                </span>
                              );
                            }

                            if (column.accessorKey === 'actions' && onStatusChange) {
                              const isSuspended = row.status === 'suspended';
                              return (
                                <button
                                  type="button"
                                  onClick={() => onStatusChange(row.tenantId, row.status)}
                                  className={cn(
                                    'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                                    isSuspended
                                      ? 'bg-emerald-500/12 text-emerald-700 hover:bg-emerald-500/20'
                                      : 'bg-red-500/12 text-red-600 hover:bg-red-500/20'
                                  )}
                                >
                                  {isSuspended ? (
                                    <PlayIcon size={13} weight="fill" aria-hidden="true" />
                                  ) : (
                                    <PauseIcon size={13} weight="fill" aria-hidden="true" />
                                  )}
                                  {isSuspended ? 'Activar' : 'Suspender'}
                                </button>
                              );
                            }

                            if (column.accessorKey === 'actions' && onPaymentClick) {
                              const needsAction =
                                row.status === 'mora' ||
                                row.status === 'pastDue' ||
                                row.status === 'noVerify';
                              return (
                                <button
                                  type="button"
                                  onClick={() => onPaymentClick(row)}
                                  className={cn(
                                    'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors',
                                    needsAction
                                      ? 'bg-primary text-background hover:bg-primary/90'
                                      : 'border border-primary/15 bg-background text-primary hover:bg-primary/6'
                                  )}
                                >
                                  {row.subscriptionId ? 'Registrar pago' : 'Asignar plan'}
                                </button>
                              );
                            }

                            return (
                              <span className="inline-flex text-foreground/45">
                                <DotsThreeVerticalIcon size={18} aria-hidden="true" />
                              </span>
                            );
                          })()}
                        </div>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
