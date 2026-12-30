'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { PlusIcon, UsersThreeIcon } from '@phosphor-icons/react';
import type { Employee } from '@/features/dashboard/business/api/team.api';
import { cn } from '@/shared/utils/cn';
import UserAvatar from '@/shared/components/UserAvatar';

interface SidebarProps {
  employees: Employee[];
  selectedEmployeeId: string | null;
  onSelectEmployee: (id: string | null) => void;
  onNewEmployee: () => void;
  onCloseMobile?: () => void;
}

export default function Sidebar({
  employees,
  selectedEmployeeId,
  onSelectEmployee,
  onNewEmployee,
  onCloseMobile,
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

  const handleSelect = (id: string | null) => {
    onSelectEmployee(id);
    triggerMobileClose();
  };

  const handleNewEmployee = () => {
    onNewEmployee();
    triggerMobileClose();
  };

  return (
    <aside
      ref={containerRef}
      className="flex h-full w-full flex-col overflow-y-auto bg-background px-4 py-6 sm:px-5"
    >
      <h2 className="mb-6 flex min-h-11 items-center px-3 text-xl font-semibold leading-[1.08] tracking-[-0.03em] text-primary sm:text-2xl">
        Equipo
      </h2>

      <nav className="flex w-full flex-col gap-6" aria-label="Navegación de Equipo">
        <div className="flex flex-col gap-2">
          <h3 className="px-3 text-xs font-medium uppercase tracking-wider text-foreground/45 sm:text-sm">
            Acciones
          </h3>
          <button
            type="button"
            onClick={handleNewEmployee}
            className="gsap-menu-item flex w-full cursor-pointer items-center gap-3 rounded-full px-4 py-2.5 text-left text-base font-normal leading-relaxed text-foreground/75 outline-offset-2 transition-colors duration-200 hover:bg-primary/8 hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent sm:px-5 sm:text-lg"
          >
            <PlusIcon size={22} weight="regular" className="shrink-0" aria-hidden="true" />
            <span className="truncate">Nuevo empleado</span>
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="px-3 text-xs font-medium uppercase tracking-wider text-foreground/45 sm:text-sm">
            Miembros
          </h3>

          <ul className="flex flex-col gap-1.5">
            <li className="gsap-menu-item">
              <button
                type="button"
                aria-pressed={selectedEmployeeId === null}
                onClick={() => handleSelect(null)}
                className={cn(
                  'group flex w-full cursor-pointer items-center justify-between gap-3 rounded-full px-4 py-2.5 text-left text-base font-normal leading-relaxed outline-offset-2 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-accent sm:px-5 sm:text-lg',
                  selectedEmployeeId === null
                    ? 'bg-primary text-background shadow-sm'
                    : 'text-foreground/75 hover:bg-primary/8 hover:text-foreground'
                )}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <UsersThreeIcon size={22} weight="regular" className="shrink-0" aria-hidden="true" />
                  <span className="truncate">Todos</span>
                </span>
                <span
                  className={cn(
                    'shrink-0 rounded-full px-2.5 py-0.5 text-sm font-medium tabular-nums',
                    selectedEmployeeId === null
                      ? 'bg-background/20 text-background'
                      : 'text-foreground/60'
                  )}
                >
                  {employees.length}
                </span>
              </button>
            </li>

            {employees.length === 0 ? (
              <li className="px-4 py-4 text-sm font-medium text-foreground/55">
                Aún no hay empleados registrados.
              </li>
            ) : (
              employees.map((employee) => {
                const isSelected = selectedEmployeeId === employee.userId;

                return (
                  <li key={employee.userId} className="gsap-menu-item">
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleSelect(employee.userId)}
                      className={cn(
                        'group flex w-full cursor-pointer items-center justify-between gap-3 rounded-full px-4 py-2.5 text-left text-base font-normal leading-relaxed outline-offset-2 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-accent sm:px-5 sm:text-lg',
                        isSelected
                          ? 'bg-primary text-background shadow-sm'
                          : 'text-foreground/75 hover:bg-primary/8 hover:text-foreground'
                      )}
                    >
                      <span className="flex min-w-0 flex-1 items-center gap-3">
                        <UserAvatar
                          name={employee.email || employee.name}
                          src={employee.avatar}
                          size={26}
                          shape="circle"
                          interactive={false}
                        />
                        <span className="truncate">{employee.name}</span>
                      </span>

                      <span
                        className={cn(
                          'shrink-0 rounded-full px-2.5 py-0.5 text-sm font-medium tabular-nums',
                          isSelected
                            ? 'bg-background/20 text-background'
                            : 'text-foreground/60'
                        )}
                      >
                        {employee._count.sales}
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      </nav>

      <div className="mt-auto pt-6">
        <div className="rounded-3xl border border-primary/[0.06] bg-background p-5 shadow-[0_14px_38px_rgba(9,9,11,0.06)]">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-medium text-foreground/55 sm:text-sm">
              Total miembros
            </p>
            <UsersThreeIcon
              size={20}
              weight="regular"
              aria-hidden="true"
              className="shrink-0 text-primary/60"
            />
          </div>
          <p className="mt-2 text-2xl font-semibold leading-none tracking-tight text-primary tabular-nums">
            {employees.length}
          </p>
        </div>
      </div>
    </aside>
  );
}
