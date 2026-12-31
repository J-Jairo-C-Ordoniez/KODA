'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import {
  CheckCircleIcon,
  PlusIcon,
  UsersThreeIcon,
  WalletIcon,
} from '@phosphor-icons/react';
import { CustomerFilterType } from '@/features/dashboard/business/hooks/useCustomers';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/shared/utils/cn';

interface SidebarProps {
  onCloseMobile?: () => void;
  filterType: CustomerFilterType;
  onFilterChange: (type: CustomerFilterType) => void;
  onNewCustomer?: () => void;
  canCreate?: boolean;
  totalWithDebt: number;
  totalPaid: number;
  totalDebtSum: number;
}

export default function Sidebar({
  onCloseMobile,
  filterType,
  onFilterChange,
  onNewCustomer,
  canCreate = true,
  totalWithDebt,
  totalPaid,
  totalDebtSum,
}: SidebarProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.gsap-menu-item', {
        x: -8,
        opacity: 0,
        stagger: 0.04,
        duration: 0.35,
        ease: 'power2.out',
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  const triggerMobileClose = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 768 && onCloseMobile) {
      onCloseMobile();
    }
  };

  const handleSelectFilter = (type: CustomerFilterType) => {
    onFilterChange(type);
    triggerMobileClose();
  };

  const filterItems: Array<{
    id: CustomerFilterType;
    label: string;
    icon: React.ElementType;
    count: number;
    isAlert?: boolean;
  }> = [
    {
      id: 'all',
      label: 'Todos',
      icon: UsersThreeIcon,
      count: totalWithDebt + totalPaid,
    },
    {
      id: 'with-debt',
      label: 'Con deuda',
      icon: WalletIcon,
      count: totalWithDebt,
      isAlert: totalWithDebt > 0,
    },
    {
      id: 'paid',
      label: 'Al día',
      icon: CheckCircleIcon,
      count: totalPaid,
    },
  ];

  return (
    <aside
      ref={containerRef}
      className="flex h-full w-full flex-col overflow-y-auto bg-background px-4 py-6 sm:px-5"
    >
      <h2 className="mb-6 flex min-h-11 items-center px-3 text-xl font-semibold leading-[1.08] tracking-[-0.03em] text-primary sm:text-2xl">
        Clientes
      </h2>

      <nav className="flex w-full flex-col gap-6" aria-label="Navegación de Clientes">
        {canCreate && onNewCustomer && (
          <div className="flex flex-col gap-2">
            <h3 className="px-3 text-xs font-medium uppercase tracking-wider text-foreground/45 sm:text-sm">
              Acciones
            </h3>
            <button
              type="button"
              onClick={() => {
                onNewCustomer();
                triggerMobileClose();
              }}
              className="gsap-menu-item flex w-full cursor-pointer items-center gap-3 rounded-full px-4 py-2.5 text-left text-base font-normal leading-relaxed text-foreground/75 outline-offset-2 transition-colors duration-200 hover:bg-primary/8 hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent sm:px-5 sm:text-lg"
            >
              <PlusIcon size={22} weight="regular" className="shrink-0" aria-hidden="true" />
              <span className="truncate">Nuevo cliente</span>
            </button>
          </div>
        )}

        <div className="flex flex-col gap-2">
          <h3 className="px-3 text-xs font-medium uppercase tracking-wider text-foreground/45 sm:text-sm">
            Filtros
          </h3>

          <ul className="flex flex-col gap-1.5">
            {filterItems.map((item) => {
              const isActive = filterType === item.id;
              const hasNumericAlert = item.isAlert && item.count > 0;

              return (
                <li key={item.id} className="gsap-menu-item">
                  <button
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleSelectFilter(item.id)}
                    className={cn(
                      'group flex w-full cursor-pointer items-center justify-between gap-3 rounded-full px-4 py-2.5 text-left text-base font-normal leading-relaxed outline-offset-2 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-accent sm:px-5 sm:text-lg',
                      isActive
                        ? 'bg-primary text-background shadow-sm'
                        : 'text-foreground/75 hover:bg-primary/8 hover:text-foreground'
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <item.icon
                        size={22}
                        weight="regular"
                        className="shrink-0"
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </span>

                    <span
                      className={cn(
                        'shrink-0 rounded-full px-2.5 py-0.5 text-sm font-medium tabular-nums',
                        isActive
                          ? 'bg-background/20 text-background'
                          : hasNumericAlert
                            ? 'bg-amber-500/12 text-amber-700'
                            : 'text-foreground/60'
                      )}
                    >
                      {item.count}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      <div className="mt-auto pt-6">
        <div className="rounded-3xl border border-primary/[0.06] bg-background p-5 shadow-[0_14px_38px_rgba(9,9,11,0.06)]">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-medium text-foreground/55 sm:text-sm">
              Por cobrar
            </p>
            <WalletIcon
              size={20}
              weight="regular"
              aria-hidden="true"
              className="shrink-0 text-amber-600"
            />
          </div>
          <p className="mt-2 text-2xl font-semibold leading-none tracking-tight text-primary tabular-nums">
            {formatCurrency(totalDebtSum)}
          </p>
        </div>
      </div>
    </aside>
  );
}
