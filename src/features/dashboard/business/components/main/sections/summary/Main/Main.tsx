'use client';

import ViewGeneral from '@/features/dashboard/business/components/main/sections/summary/Main/Sections/ViewGeneral';
import Finances from '@/features/dashboard/business/components/main/sections/summary/Main/Sections/Finances';
import Inventory from '@/features/dashboard/business/components/main/sections/summary/Main/Sections/Inventory';

interface SummaryMainProps {
  activeTab: string;
}

export default function SummaryMain({ activeTab }: SummaryMainProps) {
  return (
    <main className="space-y-8">
      {activeTab === 'view-general' && <ViewGeneral activeTab={activeTab} />}

      {activeTab === 'finances' && <Finances activeTab={activeTab} />}

      {activeTab === 'inventory' && <Inventory activeTab={activeTab} />}
    </main>
  );
}
