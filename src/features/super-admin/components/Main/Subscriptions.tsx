'use client';

import { useState, useEffect } from 'react';
import {
  CheckCircleIcon,
  CreditCardIcon,
  CurrencyDollarIcon,
  GiftIcon,
  MagnifyingGlassIcon,
  SpinnerGapIcon,
  WarningCircleIcon,
  XIcon,
} from '@phosphor-icons/react';
import Loader from '@/shared/components/Loader';
import Button from '@/shared/components/Button';
import KPIs from '@/features/dashboard/business/components/main/sections/summary/Main/ui/KPIs';
import SummarySectionHeader from '@/features/dashboard/business/components/main/sections/summary/Main/ui/SummarySectionHeader';
import Table from '@/features/super-admin/components/Main/ui/Table';
import Toaster from '@/shared/components/Toaster';
import useToast from '@/shared/hooks/useToast';
import { useSubscriptions } from '@/features/super-admin/hooks/useSubscriptions';
import { formatCurrency } from '@/lib/formatters';

const fieldLabelClass = 'block text-sm font-medium leading-snug text-primary/80';
const fieldInputClass =
  'w-full rounded-2xl border border-primary/15 bg-background px-4 py-3 text-sm font-normal text-primary placeholder:text-foreground/40 outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20';

export default function Subscriptions() {
  const {
    subscriptions,
    stats,
    plans,
    isLoading,
    error,
    fetchSubscriptions,
    registerPayment,
    assignPlan,
  } = useSubscriptions();
  const { toasts, showToast, removeToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [selectedTenant, setSelectedTenant] = useState<{
    id: string;
    name: string;
    subscriptionId?: string;
    price: number;
  } | null>(null);
  const [paymentData, setPaymentData] = useState({
    method: 'transfer',
    manualEndDate: '',
    selectedPlanId: '',
    isFreeTrial: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    void fetchSubscriptions();
  }, [fetchSubscriptions]);

  const filteredSubs = subscriptions.filter(
    (t) =>
      t.businessName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.subscription?.plan?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOpenModal = (
    tenantId: string,
    subscriptionId: string | null | undefined,
    price: number,
    businessName: string
  ) => {
    setSelectedTenant({
      id: tenantId,
      name: businessName,
      subscriptionId: subscriptionId || undefined,
      price,
    });
    const defaultPlanId = !subscriptionId && plans.length > 0 ? plans[0].planId : '';
    setPaymentData({
      method: 'transfer',
      manualEndDate: '',
      selectedPlanId: defaultPlanId,
      isFreeTrial: false,
    });
    setIsModalOpen(true);
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTenant) return;
    setIsSubmitting(true);

    try {
      if (selectedTenant.subscriptionId) {
        const res = await registerPayment({
          subscriptionId: selectedTenant.subscriptionId,
          amount: selectedTenant.price,
          method: paymentData.method,
          manualEndDate: paymentData.manualEndDate || undefined,
        });

        if (res.success) {
          showToast('success', 'Pago registrado.', 'La vigencia de la suscripción se extendió.');
          setIsModalOpen(false);
        } else {
          showToast('error', 'Error al registrar.', res.error || 'Ocurrió un error inesperado');
        }
      } else {
        const selectedPlan = plans.find((p) => p.planId === paymentData.selectedPlanId);
        if (!selectedPlan) {
          showToast('warning', 'Plan requerido.', 'Selecciona un plan para iniciar la suscripción.');
          setIsSubmitting(false);
          return;
        }

        const res = await assignPlan({
          tenantId: selectedTenant.id,
          planId: paymentData.selectedPlanId,
          amount: Number(selectedPlan.price),
          method: paymentData.method,
          manualEndDate: paymentData.manualEndDate || undefined,
          isFreeTrial: paymentData.isFreeTrial,
        });

        if (res.success) {
          showToast('success', 'Plan asignado.', 'El negocio ahora tiene una suscripción activa.');
          setIsModalOpen(false);
        } else {
          showToast('error', 'Error al asignar.', res.error || 'Ocurrió un error inesperado');
        }
      }
    } catch (err: unknown) {
      showToast('error', 'Error', err instanceof Error ? err.message : 'Ocurrió un error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayPrice = () => {
    if (paymentData.isFreeTrial) return 0;
    if (selectedTenant?.subscriptionId) return selectedTenant.price;
    const plan = plans.find((p) => p.planId === paymentData.selectedPlanId);
    return plan ? Number(plan.price) : 0;
  };

  return (
    <main className="@container min-h-screen w-full space-y-6 bg-background px-4 py-8 pt-20 sm:px-6 md:pt-8 lg:px-8 2xl:px-[8vw]">
      <Toaster toasts={toasts} removeToast={removeToast} />

      <section className="space-y-5 animate-in fade-in duration-500">
        <SummarySectionHeader
          title="Negocios y"
          highlight="suscripciones."
        />

        {isLoading && (
          <div className="flex min-h-[50svh] w-full items-center justify-center py-20">
            <Loader />
          </div>
        )}

        {!isLoading && error && (
          <article
            aria-label="Error al cargar suscripciones"
            className="mx-auto flex min-h-[48svh] w-full max-w-3xl flex-col items-center justify-center px-6 py-20 text-center sm:px-8"
          >
            <header className="space-y-4 sm:space-y-5">
              <h2 className="text-[clamp(2rem,4.5vw,3.25rem)] font-medium leading-[1.04] tracking-tight text-primary">
                No pudimos cargar las suscripciones.
              </h2>
              <p className="mx-auto max-w-lg text-lg font-normal leading-relaxed text-pretty text-foreground/75 sm:text-xl">
                {error}
              </p>
            </header>

            <div className="mt-8 sm:mt-10">
              <Button variant="dark" shape="pill" size="lg" onClick={() => void fetchSubscriptions()}>
                Reintentar
              </Button>
            </div>
          </article>
        )}

        {!isLoading && !error && (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <KPIs
                title="MRR mensual"
                value={formatCurrency(Number(stats.mrr) || 0)}
                icon={CurrencyDollarIcon}
                accentColorClassName="text-editorial-blue"
                footer={<p>Ingresos recurrentes estimados del mes.</p>}
              />
              <KPIs
                title="Activas"
                value={`${stats.activeCount}`.padStart(2, '0')}
                icon={CheckCircleIcon}
                accentColorClassName="text-emerald-600"
                footer={<p>Negocios con plan vigente.</p>}
              />
              <KPIs
                title="En mora / vencidas"
                value={`${stats.pastDueCount}`.padStart(2, '0')}
                icon={WarningCircleIcon}
                accentColorClassName={stats.pastDueCount > 0 ? 'text-red-600' : 'text-emerald-600'}
                footer={<p>Requieren renovación o seguimiento.</p>}
              />
            </div>

            <div className="rounded-3xl border border-primary/[0.06] bg-background p-5 shadow-[0_14px_38px_rgba(9,9,11,0.06)] sm:p-7">
              <header className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-primary sm:text-xl">
                    Cobros y vigencias
                  </h3>
                  <p className="mt-0.5 text-sm text-foreground/55">
                    Asigna planes o registra renovaciones de cada negocio.
                  </p>
                </div>

                <div className="flex w-full items-center gap-2.5 rounded-full border border-primary/15 bg-background px-4 py-2.5 transition-colors focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20 sm:w-72">
                  <MagnifyingGlassIcon
                    size={18}
                    aria-hidden="true"
                    className="shrink-0 text-foreground/45"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar negocio o plan..."
                    aria-label="Buscar negocio o plan"
                    className="w-full min-w-0 bg-transparent text-sm font-normal text-primary placeholder:text-foreground/45 outline-none [&::-webkit-search-cancel-button]:hidden"
                  />
                </div>
              </header>

              <Table
                columns={[
                  { accessorKey: 'businessName', header: 'Negocio' },
                  { accessorKey: 'plan', header: 'Plan' },
                  { accessorKey: 'endDate', header: 'Vence' },
                  { accessorKey: 'status', header: 'Estado' },
                  { accessorKey: 'actions', header: 'Acciones' },
                ]}
                data={filteredSubs.map((t) => ({
                  tenantId: t.tenantId,
                  subscriptionId: t.subscription?.subscriptionId,
                  businessName: t.businessName || 'Desconocido',
                  plan: t.subscription?.plan || null,
                  subscription: t.subscription,
                  endDate: t.subscription?.endDate || null,
                  status: t.subscription?.status || t.status || 'noVerify',
                }))}
                isSearching={false}
                onPaymentClick={(row) => {
                  handleOpenModal(
                    row.tenantId,
                    row.subscriptionId,
                    Number(row.plan?.price || 0),
                    row.businessName
                  );
                }}
              />
            </div>
          </>
        )}
      </section>

      {isModalOpen && selectedTenant && (
        <div className="fixed inset-0 z-150 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-[#1e1b17]/30 backdrop-blur-sm"
            aria-hidden="true"
            onClick={() => setIsModalOpen(false)}
          />
          <section
            role="dialog"
            aria-modal="true"
            aria-label={selectedTenant.subscriptionId ? 'Registrar pago' : 'Asignar plan'}
            className="relative w-full max-w-md rounded-[2rem] border border-primary/10 bg-[#f8f7f3] p-6 shadow-2xl sm:p-7"
          >
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              aria-label="Cerrar modal"
              className="absolute right-5 top-5 inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-primary/70 transition-colors hover:bg-primary/6 hover:text-primary"
            >
              <XIcon size={18} aria-hidden="true" />
            </button>

            <h2 className="text-2xl font-semibold tracking-tight text-primary">
              {selectedTenant.subscriptionId ? 'Registrar pago' : 'Asignar plan'}
            </h2>
            <p className="mt-1 text-sm text-foreground/60">
              {selectedTenant.subscriptionId
                ? `Confirma el pago de ${selectedTenant.name} para renovar su plan.`
                : `Inicia la suscripción de ${selectedTenant.name}.`}
            </p>

            <form onSubmit={handlePaymentSubmit} className="mt-6 space-y-4">
              {!selectedTenant.subscriptionId && (
                <>
                  <div className="space-y-1.5">
                    <label htmlFor="sub-plan-select" className={fieldLabelClass}>
                      Seleccionar plan
                    </label>
                    <select
                      id="sub-plan-select"
                      value={paymentData.selectedPlanId}
                      onChange={(e) =>
                        setPaymentData({ ...paymentData, selectedPlanId: e.target.value })
                      }
                      className={fieldInputClass}
                    >
                      {plans.map((p) => (
                        <option key={p.planId} value={p.planId}>
                          {p.name} — {formatCurrency(Number(p.price))}/{p.interval}
                        </option>
                      ))}
                    </select>
                  </div>

                  <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-primary/12 bg-background p-3.5 transition-colors hover:bg-primary/[0.02]">
                    <input
                      type="checkbox"
                      checked={paymentData.isFreeTrial}
                      onChange={(e) =>
                        setPaymentData({ ...paymentData, isFreeTrial: e.target.checked })
                      }
                      className="size-4 accent-primary"
                    />
                    <div className="min-w-0">
                      <span className="flex items-center gap-1.5 text-sm font-semibold text-primary">
                        <GiftIcon size={16} aria-hidden="true" />
                        Prueba gratuita
                      </span>
                      <p className="text-xs text-foreground/55">El pago inicial será de $0.</p>
                    </div>
                  </label>
                </>
              )}

              <div className="space-y-1.5">
                <span className={fieldLabelClass}>Monto a registrar</span>
                <div className="flex min-h-[46px] items-center rounded-2xl border border-primary/10 bg-primary/[0.03] px-4 text-sm font-semibold text-primary tabular-nums">
                  {formatCurrency(displayPrice())}
                </div>
              </div>

              {!paymentData.isFreeTrial && (
                <div className="space-y-1.5">
                  <label htmlFor="sub-method-select" className={fieldLabelClass}>
                    Método de pago
                  </label>
                  <select
                    id="sub-method-select"
                    value={paymentData.method}
                    onChange={(e) => setPaymentData({ ...paymentData, method: e.target.value })}
                    className={fieldInputClass}
                  >
                    <option value="transfer">Transferencia bancaria</option>
                    <option value="cash">Efectivo</option>
                    <option value="online">Pasarela online</option>
                  </select>
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="sub-manual-date" className={fieldLabelClass}>
                  Vigencia manual (opcional)
                </label>
                <input
                  id="sub-manual-date"
                  type="date"
                  value={paymentData.manualEndDate}
                  onChange={(e) =>
                    setPaymentData({ ...paymentData, manualEndDate: e.target.value })
                  }
                  className={fieldInputClass}
                />
                <p className="text-xs text-foreground/50">
                  Si lo dejas vacío, se sumará el intervalo del plan automáticamente.
                </p>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="dark"
                  shape="pill"
                  size="lg"
                  disabled={isSubmitting}
                  className="w-full justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <SpinnerGapIcon size={16} className="animate-spin" aria-hidden="true" />
                      Procesando...
                    </>
                  ) : (
                    <>
                      <CreditCardIcon size={17} aria-hidden="true" />
                      {selectedTenant.subscriptionId ? 'Confirmar pago' : 'Asignar e iniciar'}
                    </>
                  )}
                </Button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
