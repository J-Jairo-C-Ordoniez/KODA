'use client';

import { useState, useRef } from 'react';
import { SidebarIcon } from '@phosphor-icons/react';
import useToast from '@/shared/hooks/useToast';
import useTeam from '@/features/dashboard/business/hooks/useTeam';
import Toaster from '@/shared/components/Toaster';

import Sidebar from '@/features/dashboard/business/components/main/sections/team/Sidebar/Sidebar';
import TeamMain from '@/features/dashboard/business/components/main/sections/team/Main/Main';

export default function Team() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isFullWidthView, setIsFullWidthView] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [pendingNewEmployee, setPendingNewEmployee] = useState(false);
  const { toasts, showToast, removeToast } = useToast();

  // Soporte para gesto táctil (swipe desde la derecha para abrir/cerrar)
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isFullWidthView) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (isFullWidthView) return;
    if (touchStartX.current === null || touchStartY.current === null) return;
    const diffX = touchStartX.current - e.changedTouches[0].clientX;
    const diffY = Math.abs(touchStartY.current - e.changedTouches[0].clientY);

    if (diffY < 60) {
      if (diffX > 50 && !isSidebarOpen) {
        setIsSidebarOpen(true);
      } else if (diffX < -50 && isSidebarOpen) {
        setIsSidebarOpen(false);
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  const {
    employees,
    isLoading,
    isSaving,
    error,
    loadEmployees,
    createEmployee,
    updateEmployee,
    deleteEmployee,
  } = useTeam();

  const handleNewEmployeeFromSidebar = () => {
    setPendingNewEmployee(true);
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative flex min-h-screen w-full bg-background"
    >
      <Toaster toasts={toasts} removeToast={removeToast} />

      {/* Main content (Center) */}
      <div className="custom-scrollbar relative min-w-0 flex-1 px-4 py-8 pt-20 sm:px-6 md:pt-8 lg:px-8 2xl:px-[8vw]">
        <div className="@container w-full">
          <TeamMain
            showToast={showToast}
            selectedEmployeeId={selectedEmployeeId}
            employees={employees}
            isLoading={isLoading}
            isSaving={isSaving}
            error={error}
            onRetry={loadEmployees}
            createEmployee={createEmployee}
            updateEmployee={updateEmployee}
            deleteEmployee={deleteEmployee}
            pendingNewEmployee={pendingNewEmployee}
            onNewEmployeeHandled={() => setPendingNewEmployee(false)}
            isSidebarOpen={isSidebarOpen && !isFullWidthView}
            onFullWidthChange={setIsFullWidthView}
          />
        </div>
      </div>

      {!isFullWidthView && (
        <>
          {/* Sidebar toggle button (Right) */}
          <button
            type="button"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            aria-expanded={isSidebarOpen}
            className="fixed right-4 top-6 z-110 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-background/90 text-primary/75 backdrop-blur-sm transition-colors duration-200 hover:bg-primary/5 hover:text-primary active:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent md:bg-transparent md:backdrop-blur-none lg:right-6"
            title={isSidebarOpen ? 'Ocultar menú lateral' : 'Mostrar menú lateral'}
            aria-label="Alternar menú lateral"
          >
            <SidebarIcon
              size={22}
              weight="regular"
              className={`transition-transform duration-200 ${isSidebarOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          {/* Mobile overlay */}
          {isSidebarOpen && (
            <div
              className="fixed inset-0 z-40 bg-black/10 backdrop-blur-[1px] transition-opacity md:hidden"
              onClick={() => setIsSidebarOpen(false)}
            />
          )}

          {/* Sidebar panel (Right) */}
          <div
            className={`shrink-0 border-l border-primary/10 bg-background transition-all duration-300
              fixed inset-y-0 right-0 z-50 w-65
              ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}
              md:sticky md:top-0 md:h-screen md:translate-x-0
              ${isSidebarOpen ? 'md:w-80 md:opacity-100' : 'md:w-0 md:overflow-hidden md:border-l-0 md:opacity-0'}
            `}
          >
            <Sidebar
              employees={employees}
              selectedEmployeeId={selectedEmployeeId}
              onSelectEmployee={setSelectedEmployeeId}
              onNewEmployee={handleNewEmployeeFromSidebar}
              onCloseMobile={() => setIsSidebarOpen(false)}
            />
          </div>
        </>
      )}
    </div>
  );
}
