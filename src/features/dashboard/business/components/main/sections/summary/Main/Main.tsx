'use client';

import ViewGeneral from '@/features/dashboard/business/components/main/sections/summary/Main/Sections/ViewGeneral';
import Finances from '@/features/dashboard/business/components/main/sections/summary/Main/Sections/Finances';
import Inventory from '@/features/dashboard/business/components/main/sections/summary/Main/Sections/Inventory';

interface SummaryMainProps {
  activeTab: string;
  onRefreshSidebar?: () => void;
}

export default function SummaryMain({ activeTab, onRefreshSidebar }: SummaryMainProps) {
  return (
    <main className="space-y-8">
      {activeTab === 'view-general' && (
        <ViewGeneral activeTab={activeTab} onRefreshSidebar={onRefreshSidebar} />
      )}

      {activeTab === 'finances' && (
        <Finances activeTab={activeTab} onRefreshSidebar={onRefreshSidebar} />
      )}

      {activeTab === 'inventory' && (
        <Inventory activeTab={activeTab} onRefreshSidebar={onRefreshSidebar} />
      )}
    </main>
  );
}
