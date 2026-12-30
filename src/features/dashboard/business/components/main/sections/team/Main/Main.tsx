'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react';
import type { Employee } from '@/features/dashboard/business/api/team.api';
import type { ToastType } from '@/shared/hooks/useToast';

import EmployeeCard from '@/features/dashboard/business/components/main/sections/team/Main/ui/EmployeeCard';
import EmployeeCardSkeleton from '@/features/dashboard/business/components/main/sections/team/Main/ui/EmployeeCardSkeleton';
import EmployeeDrawer from '@/features/dashboard/business/components/main/sections/team/Main/ui/EmployeeDrawer';
import EmployeeForm from '@/features/dashboard/business/components/main/sections/team/Main/ui/EmployeeForm';
import Button from '@/shared/components/Button';

type ActiveView = 'grid' | 'create-employee' | 'details';
type ToastHandler = (type: ToastType, message: string, description?: string) => void;

interface TeamMainProps {
  showToast: ToastHandler;
  selectedEmployeeId: string | null;
  employees: Employee[];
  isLoading: boolean;
  isSaving: boolean;
  error?: string | null;
  onRetry?: () => void;
  createEmployee: (data: any) => Promise<{ success: boolean; error?: string; details?: Record<string, string[]> }>;
  updateEmployee: (id: string, data: any) => Promise<{ success: boolean; error?: string; details?: Record<string, string[]> }>;
  deleteEmployee: (id: string) => Promise<{ success: boolean; error?: string }>;
  pendingNewEmployee?: boolean;
  onNewEmployeeHandled?: () => void;
  isSidebarOpen: boolean;
  onFullWidthChange?: (isFullWidth: boolean) => void;
}

export default function TeamMain({
  showToast,
  selectedEmployeeId,
  employees,
  isLoading,
  isSaving,
  error,
  onRetry,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  pendingNewEmployee,
  onNewEmployeeHandled,
  isSidebarOpen,
  onFullWidthChange,
}: TeamMainProps) {
  const [activeView, setActiveView] = useState<ActiveView>('grid');
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [selectedDetailEmployeeId, setSelectedDetailEmployeeId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    onFullWidthChange?.(activeView !== 'grid');
  }, [activeView, onFullWidthChange]);

  useEffect(() => {
    if (pendingNewEmployee) {
      setEditingEmployee(null);
      setActiveView('create-employee');
      onNewEmployeeHandled?.();
    }
  }, [pendingNewEmployee, onNewEmployeeHandled]);

  const selectedEmployee = useMemo<Employee | null>(() => {
    if (!selectedEmployeeId) return null;
    return employees.find((e) => e.userId === selectedEmployeeId) ?? null;
  }, [employees, selectedEmployeeId]);

  const detailEmployee = useMemo<Employee | null>(() => {
    if (!selectedDetailEmployeeId) return null;
    return employees.find((e) => e.userId === selectedDetailEmployeeId) ?? null;
  }, [employees, selectedDetailEmployeeId]);

  const displayedEmployees = useMemo<Employee[]>(() => {
    let list = selectedEmployee ? [selectedEmployee] : employees;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (emp) =>
          emp.name.toLowerCase().includes(q) || emp.email.toLowerCase().includes(q)
      );
    }
    return list;
  }, [employees, selectedEmployee, searchQuery]);

  const handleOpenDetails = (employee: Employee) => {
    setSelectedDetailEmployeeId(employee.userId);
    setActiveView('details');
  };

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    setActiveView('create-employee');
  };

  const handleSave = async (data: any) => {
    if (editingEmployee) {
      const res = await updateEmployee(editingEmployee.userId, data);
      if (res.success) {
        showToast('success', 'Empleado actualizado', 'Los cambios se guardaron correctamente.');
        setActiveView('grid');
        setEditingEmployee(null);
      } else {
        showToast('error', 'Error al actualizar', res.error);
      }
      return res;
    } else {
      const res = await createEmployee(data);
      if (res.success) {
        showToast('success', 'Empleado creado', 'El nuevo miembro ya puede iniciar sesión.');
        setActiveView('grid');
      } else {
        showToast('error', 'Error al crear empleado', res.error);
      }
      return res;
    }
  };

  const handleDelete = async (
    employeeId: string,
    options?: { skipConfirm?: boolean }
  ) => {
    const emp = employees.find((e) => e.userId === employeeId);
    if (!emp) return { success: false, error: 'Empleado no encontrado' };
    if (
      options?.skipConfirm ||
      confirm(`¿Estás seguro de que deseas eliminar al empleado "${emp.name}"?`)
    ) {
      const res = await deleteEmployee(employeeId);
      if (res.success) {
        showToast('success', 'Empleado eliminado', 'El miembro fue removido del equipo.');
        if (selectedDetailEmployeeId === employeeId) {
          setSelectedDetailEmployeeId(null);
          setActiveView('grid');
        }
      } else {
        showToast('error', 'Error al eliminar', res.error);
      }
      return res;
    }
    return { success: false };
  };

  return (
    <main className="w-full space-y-6">
      {activeView === 'create-employee' && (
        <EmployeeForm
          key={editingEmployee?.userId ?? 'new'}
          editingEmployee={editingEmployee}
          onCancel={() => {
            setActiveView('grid');
            setEditingEmployee(null);
          }}
          onSave={handleSave}
          isSaving={isSaving}
        />
      )}

      {activeView === 'details' && detailEmployee && (
        <EmployeeDrawer
          isOpen
          employee={detailEmployee}
          onClose={() => {
            setSelectedDetailEmployeeId(null);
            setActiveView('grid');
          }}
        />
      )}

      {activeView === 'grid' && (
        <section className="space-y-6 animate-in fade-in duration-500">
          {/* Buscador estilo Store */}
          <div className="border-b border-primary/10 pb-3 transition-colors focus-within:border-primary/30">
            <form
              role="search"
              onSubmit={(e) => e.preventDefault()}
              className="relative flex items-center"
            >
              <MagnifyingGlassIcon
                size={22}
                weight="regular"
                aria-hidden="true"
                className="pointer-events-none shrink-0 text-foreground/60"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar empleados"
                aria-label="Buscar empleados"
                className="w-full bg-transparent py-1.5 pl-3.5 pr-10 text-xl font-medium leading-tight tracking-tight text-primary placeholder:text-foreground/50 focus:outline-none sm:text-2xl [&::-webkit-search-cancel-button]:hidden"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Limpiar búsqueda"
                  title="Limpiar búsqueda"
                  className="absolute right-0 inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-foreground/60 transition-colors hover:bg-primary/6 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <XIcon size={18} weight="regular" aria-hidden="true" />
                </button>
              )}
            </form>
          </div>

          {error && employees.length === 0 ? (
            <article
              aria-label="Error al cargar equipo"
              className="mx-auto flex min-h-[48svh] w-full max-w-3xl flex-col items-center justify-center px-6 py-20 text-center sm:px-8"
            >
              <header className="space-y-4 sm:space-y-5">
                <h2 className="text-[clamp(2rem,4.5vw,3.25rem)] font-medium leading-[1.04] tracking-tight text-primary">
                  No pudimos cargar el equipo.
                </h2>
                <p className="mx-auto max-w-lg text-lg font-normal leading-relaxed text-pretty text-foreground/75 sm:text-xl">
                  {error}
                </p>
              </header>

              {onRetry && (
                <div className="mt-8 sm:mt-10">
                  <Button variant="dark" shape="pill" size="lg" onClick={onRetry}>
                    Reintentar
                  </Button>
                </div>
              )}
            </article>
          ) : isLoading && employees.length === 0 ? (
            <div
              role="status"
              aria-busy="true"
              aria-label="Cargando empleados"
              className={`grid grid-cols-1 gap-4 @2xl:grid-cols-2 ${isSidebarOpen ? '' : '@4xl:grid-cols-3'}`}
            >
              {Array.from({ length: 4 }).map((_, index) => (
                <EmployeeCardSkeleton key={index} />
              ))}
            </div>
          ) : displayedEmployees.length === 0 ? (
            <article
              aria-label="Lista de empleados vacía"
              className="mx-auto flex min-h-[48svh] w-full max-w-3xl flex-col items-center justify-center px-6 py-20 text-center sm:px-8"
            >
              <header className="space-y-4 sm:space-y-5">
                <h2 className="text-[clamp(2rem,4.5vw,3.25rem)] font-medium leading-[1.04] tracking-tight text-primary">
                  {searchQuery ? 'Sin resultados.' : 'Sin empleados aún.'}
                </h2>
                <p className="mx-auto max-w-lg text-lg font-normal leading-relaxed text-pretty text-foreground/75 sm:text-xl">
                  {searchQuery
                    ? `Ningún miembro coincide con “${searchQuery.trim()}”.`
                    : 'Agrega al primer miembro de tu equipo para registrar ventas con acceso individual.'}
                </p>
              </header>

              {!searchQuery && (
                <div className="mt-8 sm:mt-10">
                  <Button
                    type="button"
                    variant="dark"
                    shape="pill"
                    size="lg"
                    onClick={() => {
                      setEditingEmployee(null);
                      setActiveView('create-employee');
                    }}
                  >
                    Crear primer empleado
                  </Button>
                </div>
              )}
            </article>
          ) : (
            <div className="space-y-4">
              {error && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-600">
                  <span>{error}</span>
                  {onRetry && (
                    <Button variant="outline" shape="pill" size="sm" onClick={onRetry}>
                      Reintentar
                    </Button>
                  )}
                </div>
              )}
              <div
                className={`grid grid-cols-1 gap-4 @2xl:grid-cols-2 ${isSidebarOpen ? '' : '@4xl:grid-cols-3'}`}
              >
                {displayedEmployees.map((emp) => (
                  <EmployeeCard
                    key={emp.userId}
                    employee={emp}
                    onOpenDrawer={handleOpenDetails}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
