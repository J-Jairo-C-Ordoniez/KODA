export interface PlanData {
  planId: string;
  name: string;
  description: string;
  price: number;
  interval: string;
  feature: string[];
}

export interface SubscriptionTransactionData {
  transactionId: string;
  amount: number;
  paymentDate: string;
  paymentMethod: string;
  reference: string | null;
}

export interface SubscriptionDetails {
  subscriptionId: string;
  status: 'active' | 'pastDue' | 'canceled' | 'noVerify' | 'mora' | 'suspended';
  startDate: string;
  endDate: string;
  daysRemaining: number;
  plan: PlanData;
  transactions: SubscriptionTransactionData[];
}

export interface TenantSubscriptionResponse {
  subscription: SubscriptionDetails | null;
  plans: PlanData[];
}

export async function fetchTenantSubscriptionApi(
  tenantId: string
): Promise<TenantSubscriptionResponse> {
  const res = await fetch(`/api/${encodeURIComponent(tenantId)}/subscription`, {
    cache: 'no-store',
  });
  const payload = await res.json().catch(() => null);
  if (!res.ok || !payload || payload.success === false) {
    throw new Error(payload?.error || 'No se pudo cargar tu suscripción');
  }
  return payload.data as TenantSubscriptionResponse;
}
