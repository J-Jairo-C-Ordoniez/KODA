"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import {
  CreditCardIcon,
  ReceiptIcon,
  SpinnerGapIcon,
} from "@phosphor-icons/react";
import {
  fetchTenantSubscriptionApi,
  type TenantSubscriptionResponse,
} from "@/features/dashboard/business/api/subscription.api";
import SubscriptionPlanTab from "@/features/dashboard/business/components/sidebar/sections/subscription/ui/SubscriptionPlanTab";
import SubscriptionHistoryTab from "@/features/dashboard/business/components/sidebar/sections/subscription/ui/SubscriptionHistoryTab";
import AccountDialog from "@/features/dashboard/business/components/sidebar/ui/AccountDialog";

type TabId = "plan" | "history";

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const NAV_GROUPS: Array<{
  title: string;
  items: Array<{ id: TabId; label: string; icon: React.ElementType }>;
}> = [
  {
    title: "Suscripción",
    items: [
      { id: "plan", label: "Plan actual", icon: CreditCardIcon },
      { id: "history", label: "Historial de pagos", icon: ReceiptIcon },
    ],
  },
];

export default function SubscriptionModal({
  isOpen,
  onClose,
}: SubscriptionModalProps) {
  const { data: session } = useSession();
  const tenantId = session?.user?.tenantId;

  const [activeTab, setActiveTab] = useState<TabId>("plan");
  const [data, setData] = useState<TenantSubscriptionResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !tenantId) return;
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    fetchTenantSubscriptionApi(tenantId)
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "No se pudo cargar tu suscripción."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, tenantId]);

  return (
    <AccountDialog
      title="Suscripción"
      isOpen={isOpen}
      onClose={onClose}
      groups={NAV_GROUPS}
      activeTab={activeTab}
      onTabChange={(tab) => setActiveTab(tab as TabId)}
    >
      {isLoading && (
        <div className="flex items-center justify-center gap-2 py-20 text-sm font-medium text-primary/60">
          <SpinnerGapIcon size={18} className="animate-spin" />
          Cargando información de tu suscripción...
        </div>
      )}

      {!isLoading && error && (
        <div className="rounded-2xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-600">
          {error}
        </div>
      )}

      {!isLoading && !error && data && (
        <>
          {activeTab === "plan" && (
            <SubscriptionPlanTab subscription={data.subscription} plans={data.plans} />
          )}
          {activeTab === "history" && (
            <SubscriptionHistoryTab transactions={data.subscription?.transactions ?? []} />
          )}
        </>
      )}
    </AccountDialog>
  );
}
