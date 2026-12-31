'use client';

import { useEffect } from 'react';
import {
  CurrencyDollarIcon,
  PercentIcon,
  StorefrontIcon,
  TrendDownIcon,
  TrendUpIcon,
  UserMinusIcon,
} from '@phosphor-icons/react';
import Loader from '@/shared/components/Loader';
import Button from '@/shared/components/Button';
import KPIs from '@/features/dashboard/business/components/main/sections/summary/Main/ui/KPIs';
import SummarySectionHeader from '@/features/dashboard/business/components/main/sections/summary/Main/ui/SummarySectionHeader';
import { useTenantMetrics } from '@/features/super-admin/hooks/useTenantMetrics';
import { formatCurrency, formatPercentage } from '@/lib/formatters';

export default function Metrics() {
  const { data, isLoading, error, fetchMetrics } = useTenantMetrics();

  useEffect(() => {
    void fetchMetrics();
  }, [fetchMetrics]);

  return (
    <main className="@container min-h-screen w-full space-y-6 bg-background px-4 py-8 pt-20 sm:px-6 md:pt-8 lg:px-8 2xl:px-[8vw]">
      <section className="space-y-5 animate-in fade-in duration-500">
        <SummarySectionHeader
          title="Tu plataforma,"
          highlight="en claro."
        />

        {isLoading && (
          <div className="flex min-h-[50svh] w-full items-center justify-center py-20">
            <Loader />
          </div>
        )}

        {!isLoading && error && (
          <article
            aria-label="Error al cargar métricas"
            className="mx-auto flex min-h-[48svh] w-full max-w-3xl flex-col items-center justify-center px-6 py-20 text-center sm:px-8"
          >
            <header className="space-y-4 sm:space-y-5">
              <h2 className="text-[clamp(2rem,4.5vw,3.25rem)] font-medium leading-[1.04] tracking-tight text-primary">
                No pudimos cargar el resumen.
              </h2>
              <p className="mx-auto max-w-lg text-lg font-normal leading-relaxed text-pretty text-foreground/75 sm:text-xl">
                {error}
              </p>
            </header>

            <div className="mt-8 sm:mt-10">
              <Button variant="dark" shape="pill" size="lg" onClick={() => void fetchMetrics()}>
                Reintentar
              </Button>
            </div>
          </article>
        )}

        {!isLoading && !error && data && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <KPIs
              title="MRR mensual"
              value={formatCurrency(data.mrr)}
              icon={CurrencyDollarIcon}
              accentColorClassName={
                data.mrr < 50000
                  ? 'text-red-600'
                  : data.mrr > 1000000
                    ? 'text-emerald-600'
                    : 'text-amber-600'
              }
              badge={{ text: 'Ingresos recurrentes' }}
              actionHref="/dashboard/admin/billing"
              actionLabel="Ir a Negocios"
              footer={<p>Suscripciones activas vigentes este mes.</p>}
            />

            <KPIs
              title="Negocios activos"
              value={`${data.activeCount}`.padStart(2, '0')}
              icon={StorefrontIcon}
              accentColorClassName="text-editorial-blue"
              badge={{ text: 'Ecosistema' }}
              actionHref="/dashboard/admin/eco"
              actionLabel="Ir a Ecosistema"
              footer={<p>Comercios habilitados operando en Koda.</p>}
            />

            <KPIs
              title="Tasa de conversión"
              value={formatPercentage(data.onboardingPercentage / 100)}
              icon={data.onboardingPercentage < 30 ? TrendDownIcon : TrendUpIcon}
              accentColorClassName={
                data.onboardingPercentage < 30 ? 'text-red-600' : 'text-emerald-600'
              }
              badge={{
                text: data.onboardingPercentage < 30 ? 'Por mejorar' : 'Saludable',
                className:
                  data.onboardingPercentage < 30
                    ? 'text-red-600 font-medium'
                    : 'text-emerald-600 font-medium',
              }}
              footer={<p>Negocios que completaron su onboarding.</p>}
            />

            <KPIs
              title="Bajas del mes"
              value={`${data.churnCount}`.padStart(2, '0')}
              icon={UserMinusIcon}
              accentColorClassName={
                data.churnCount < 5
                  ? 'text-emerald-600'
                  : data.churnCount > 10
                    ? 'text-red-600'
                    : 'text-amber-600'
              }
              badge={{ text: 'Churn mensual' }}
              footer={<p>Comercios dados de baja o suspendidos.</p>}
            />

            <KPIs
              title="Churn rate"
              value={formatPercentage(data.churnRate / 100)}
              icon={PercentIcon}
              accentColorClassName={
                data.churnRate < 5
                  ? 'text-emerald-600'
                  : data.churnRate > 10
                    ? 'text-red-600'
                    : 'text-amber-600'
              }
              badge={{
                text: data.churnRate < 5 ? 'Bajo control' : 'Requiere atención',
                className:
                  data.churnRate < 5
                    ? 'text-emerald-600 font-medium'
                    : 'text-red-600 font-medium',
              }}
              footer={<p>Porcentaje de retención perdida este mes.</p>}
            />
          </div>
        )}
      </section>
    </main>
  );
}
