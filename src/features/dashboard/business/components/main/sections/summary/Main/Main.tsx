'use client';

import ViewGeneral from '@/features/dashboard/business/components/main/sections/summary/Main/Sections/ViewGeneral';
import Finances from '@/features/dashboard/business/components/main/sections/summary/Main/Sections/Finances';
import Inventory from '@/features/dashboard/business/components/main/sections/summary/Main/Sections/Inventory';
import SalesHistory from '@/features/dashboard/business/components/main/sections/summary/Main/Sections/SalesHistory';
import PaymentsHistory from '@/features/dashboard/business/components/main/sections/summary/Main/Sections/PaymentsHistory';

interface SummaryMainProps {
  activeTab: string;
  onNavigateTab: (tab: string) => void;
}

export default function SummaryMain({ activeTab, onNavigateTab }: SummaryMainProps) {
  return (
    <main className="space-y-8">
      {activeTab === 'view-general' && (
        <ViewGeneral activeTab={activeTab} onNavigateTab={onNavigateTab} />
      )}

      {activeTab === 'finances' && (
        <Finances activeTab={activeTab} onNavigateTab={onNavigateTab} />
      )}

      {activeTab === 'inventory' && <Inventory activeTab={activeTab} />}

      {activeTab === 'sales' && <SalesHistory activeTab={activeTab} />}

      {activeTab === 'payments' && <PaymentsHistory activeTab={activeTab} />}
    </main>
  );
}
