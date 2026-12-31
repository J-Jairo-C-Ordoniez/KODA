/**
 * Cliente de API para el módulo Super Admin (Métricas, Planes, Políticas)
 */

export async function fetchPlansApi(): Promise<any[]> {
  const response = await fetch('/api/plans', { cache: 'no-store' });
  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || 'Error al obtener los planes');
  }
  return data.data || [];
}

export async function createPlanApi(planData: any): Promise<any> {
  const response = await fetch('/api/plans', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(planData)
  });
  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || 'Error al crear el plan');
  }
  return data;
}

export async function updatePlanApi(id: string, planData: any): Promise<any> {
  const response = await fetch(`/api/plans/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(planData)
  });
  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || 'Error al actualizar el plan');
  }
  return data;
}

export async function patchPlanApi(id: string, planData: any): Promise<any> {
  const response = await fetch(`/api/plans/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(planData)
  });
  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || 'Error al guardar el plan');
  }
  return data;
}

export async function deletePlanApi(id: string): Promise<any> {
  const response = await fetch(`/api/plans/${id}`, {
    method: 'DELETE'
  });
  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || 'Error al eliminar el plan');
  }
  return data;
}

export async function fetchSubscriptionsApi(): Promise<{ subs: any[]; stats: any; plans: any[] }> {
  const [subs, stats, plans] = await Promise.all([
    fetchJsonSafe('/api/subscriptions', 'No se pudieron cargar las suscripciones'),
    fetchJsonSafe('/api/subscriptions/stats', 'No se pudieron cargar las estadísticas'),
    fetchJsonSafe('/api/plans', 'No se pudieron cargar los planes'),
  ]);

  return {
    subs: Array.isArray(subs) ? subs : [],
    stats: stats ?? { mrr: 0, activeCount: 0, pastDueCount: 0 },
    plans: Array.isArray(plans) ? plans : [],
  };
}

export async function registerPaymentApi(data: { subscriptionId: string; amount: number; method: string; manualEndDate?: string }): Promise<any> {
  const res = await fetch('/api/subscriptions/payments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok || !json.success) throw new Error(json.error || 'Error al registrar el pago');
  return json;
}

export async function assignPlanApi(data: { tenantId: string; planId: string; amount: number; method: string; manualEndDate?: string; isFreeTrial?: boolean }): Promise<any> {
  const res = await fetch('/api/subscriptions/assign', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok || !json.success) throw new Error(json.error || 'Error al asignar el plan');
  return json;
}

function extractCount(val: unknown): number {
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  if (val && typeof val === 'object' && 'count' in val) {
    const num = Number((val as { count?: unknown }).count);
    return Number.isFinite(num) ? num : 0;
  }
  const num = Number(val);
  return Number.isFinite(num) ? num : 0;
}

export async function fetchTenantCountsApi(): Promise<{ total: number; active: number; suspended: number }> {
  const [total, active, suspended] = await Promise.all([
    fetchJsonSafe('/api/tenants/counts?type=all', 'No se pudo cargar el total de negocios'),
    fetchJsonSafe('/api/tenants/counts?type=active', 'No se pudo cargar los negocios activos'),
    fetchJsonSafe('/api/tenants/counts?type=suspended', 'No se pudo cargar los negocios suspendidos'),
  ]);
  return {
    total: extractCount(total),
    active: extractCount(active),
    suspended: extractCount(suspended),
  };
}

export async function fetchTenantsApi(searchQuery = '', status = ''): Promise<any[]> {
  const params = new URLSearchParams();
  if (searchQuery) params.append('search', searchQuery);
  if (status) params.append('status', status);
  const url = params.toString() ? `/api/tenants/search?${params.toString()}` : '/api/tenants';
  const data = await fetchJsonSafe(url, 'No se pudo cargar la lista de negocios');
  return Array.isArray(data) ? data : [];
}

export async function updateTenantStatusApi(tenantId: string, status: string): Promise<any> {
  const res = await fetch('/api/tenants/status', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tenantId, status }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.error || 'Error al actualizar estado');
  return data;
}

export interface TenantMetricsSummary {
  activeCount: number;
  mrr: number;
  onboardingPercentage: number;
  churnCount: number;
  churnRate: number;
}

async function fetchJsonSafe(url: string, fallbackError: string) {
  const res = await fetch(url, { cache: 'no-store' });
  const payload = await res.json().catch(() => null);
  if (!res.ok || !payload || payload.success === false) {
    throw new Error(payload?.error || fallbackError);
  }
  return payload.data;
}

export async function fetchTenantMetricsApi(): Promise<TenantMetricsSummary> {
  const [activeData, mrrData, onboardingData, churnCountData, churnRateData] = await Promise.all([
    fetchJsonSafe('/api/tenants/counts?type=active', 'No se pudo cargar el conteo de negocios'),
    fetchJsonSafe('/api/tenants/mrr', 'No se pudo cargar el MRR'),
    fetchJsonSafe('/api/tenants/onboarding', 'No se pudo cargar la tasa de conversión'),
    fetchJsonSafe('/api/tenants/churn?type=MonthlyChurnCount', 'No se pudo cargar el churn mensual'),
    fetchJsonSafe('/api/tenants/churn?type=ChurnRate', 'No se pudo cargar el churn rate'),
  ]);

  return {
    activeCount: extractCount(activeData),
    mrr: Number(mrrData) || 0,
    onboardingPercentage: onboardingData?.percentage ? Number(onboardingData.percentage) : 0,
    churnCount: extractCount(churnCountData),
    churnRate: churnRateData ? Number(churnRateData) : 0,
  };
}

export async function fetchPoliciesApi(): Promise<any> {
  const response = await fetch('/api/policies', { cache: 'no-store' });
  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || 'Error al obtener las políticas');
  }
  return data.data;
}

export async function savePoliciesApi(data: any): Promise<any> {
  const response = await fetch('/api/policies', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  const json = await response.json();
  if (!response.ok || !json.success) {
    throw new Error(json.error || 'Error al guardar las políticas');
  }
  return json;
}
