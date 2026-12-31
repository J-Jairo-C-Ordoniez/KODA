import { useState, useCallback } from 'react';
import {
  fetchTenantMetricsApi,
  type TenantMetricsSummary,
} from '@/features/super-admin/api/super-admin.api';

export function useTenantMetrics() {
  const [data, setData] = useState<TenantMetricsSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMetrics = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const summary = await fetchTenantMetricsApi();
      setData(summary);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Error de conexión al cargar las métricas.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { data, isLoading, error, fetchMetrics };
}
