"use client";

import { CheckIcon, CalendarBlankIcon, CrownSimpleIcon } from "@phosphor-icons/react";
import { formatCurrency } from "@/lib/formatters";
import type {
  PlanData,
  SubscriptionDetails,
} from "@/features/dashboard/business/api/subscription.api";

const STATUS_META: Record<
  SubscriptionDetails["status"],
  { label: string; className: string }
> = {
  active: { label: "Activa", className: "bg-emerald-500/10 text-emerald-700" },
  pastDue: { label: "Próxima a vencer", className: "bg-amber-500/10 text-amber-700" },
  mora: { label: "En mora", className: "bg-red-500/10 text-red-600" },
  suspended: { label: "Suspendida", className: "bg-red-500/10 text-red-600" },
  canceled: { label: "Cancelada", className: "bg-primary/10 text-primary/70" },
  noVerify: { label: "Sin verificar", className: "bg-amber-500/10 text-amber-700" },
};

const INTERVAL_LABELS: Record<string, string> = {
  month: "mes",
  monthly: "mes",
  mensual: "mes",
  year: "año",
  yearly: "año",
  anual: "año",
};

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-CO", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

interface SubscriptionPlanTabProps {
  subscription: SubscriptionDetails | null;
  plans: PlanData[];
}

export default function SubscriptionPlanTab({
  subscription,
  plans,
}: SubscriptionPlanTabProps) {
  const statusInfo = subscription ? STATUS_META[subscription.status] : null;
  const intervalLabel = subscription
    ? INTERVAL_LABELS[subscription.plan.interval.toLowerCase()] ?? subscription.plan.interval
    : "";

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h3 className="text-2xl font-bold tracking-tight text-primary">Plan actual</h3>
        <p className="text-sm font-medium text-foreground/55">
          Consulta el estado de tu suscripción, vigencia y planes disponibles en KODA.
        </p>
      </header>

      {/* Current subscription card */}
      {subscription ? (
        <section className="rounded-3xl border border-primary/10 bg-background p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <CrownSimpleIcon size={22} weight="fill" className="text-accent" aria-hidden="true" />
                <h4 className="text-xl font-bold tracking-tight text-primary">
                  {subscription.plan.name}
                </h4>
                {statusInfo && (
                  <span
                    className={`rounded-full px-3 py-0.5 text-xs font-semibold ${statusInfo.className}`}
                  >
                    {statusInfo.label}
                  </span>
                )}
              </div>
              <p className="text-sm font-medium text-foreground/55">
                {subscription.plan.description}
              </p>
            </div>

            <div className="text-left sm:text-right">
              <p className="text-2xl font-bold tracking-tight text-primary tabular-nums">
                {formatCurrency(subscription.plan.price)}
              </p>
              <p className="text-xs font-medium text-foreground/50">por {intervalLabel}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-primary/10">
            <div className="flex items-center gap-3 rounded-2xl bg-primary/[0.03] px-4 py-3">
              <CalendarBlankIcon size={18} className="text-primary/60 shrink-0" />
              <div>
                <p className="text-xs font-medium text-foreground/50">Inicio del período</p>
                <p className="text-sm font-semibold text-primary">
                  {formatDate(subscription.startDate)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-primary/[0.03] px-4 py-3">
              <CalendarBlankIcon size={18} className="text-primary/60 shrink-0" />
              <div>
                <p className="text-xs font-medium text-foreground/50">Vence el</p>
                <p className="text-sm font-semibold text-primary">
                  {formatDate(subscription.endDate)}
                  <span
                    className={`ml-2 text-xs font-medium ${
                      subscription.daysRemaining <= 5 ? "text-amber-700" : "text-foreground/50"
                    }`}
                  >
                    {subscription.daysRemaining > 0
                      ? `(${subscription.daysRemaining} ${subscription.daysRemaining === 1 ? "día restante" : "días restantes"})`
                      : subscription.daysRemaining === 0
                        ? "(vence hoy)"
                        : `(venció hace ${Math.abs(subscription.daysRemaining)}d)`}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {subscription.plan.feature.length > 0 && (
            <div className="space-y-2.5 pt-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary/45">
                Incluido en tu plan
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {subscription.plan.feature.map((feat, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm font-medium text-foreground/75">
                    <CheckIcon size={16} weight="bold" className="text-emerald-600 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      ) : (
        <div className="rounded-3xl border border-dashed border-primary/15 p-8 text-center space-y-1">
          <p className="text-base font-bold text-primary">Sin suscripción activa</p>
          <p className="text-sm font-medium text-foreground/55">
            Tu negocio aún no tiene un plan asignado.
          </p>
        </div>
      )}

      {/* Available plans comparison */}
      {plans.length > 0 && (
        <section className="space-y-3 pt-2 border-t border-primary/10">
          <div>
            <h4 className="text-sm font-bold text-primary">Planes disponibles</h4>
            <p className="text-xs font-medium text-foreground/50">
              Para cambiar de plan o renovar, comunícate con el equipo de soporte de KODA.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {plans.map((plan) => {
              const isCurrent = subscription?.plan.planId === plan.planId;
              const pInterval = INTERVAL_LABELS[plan.interval.toLowerCase()] ?? plan.interval;
              return (
                <article
                  key={plan.planId}
                  className={`rounded-3xl border p-5 flex flex-col gap-3 transition-colors ${
                    isCurrent
                      ? "border-primary bg-primary/[0.03] shadow-sm"
                      : "border-primary/10 bg-background"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h5 className="text-base font-bold text-primary">{plan.name}</h5>
                      <p className="text-xs font-medium text-foreground/55">{plan.description}</p>
                    </div>
                    {isCurrent && (
                      <span className="rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-background shrink-0">
                        Actual
                      </span>
                    )}
                  </div>

                  <p className="text-xl font-bold text-primary tabular-nums">
                    {formatCurrency(plan.price)}
                    <span className="text-xs font-medium text-foreground/50"> / {pInterval}</span>
                  </p>

                  {plan.feature.length > 0 && (
                    <ul className="space-y-1.5 pt-2 border-t border-primary/10">
                      {plan.feature.slice(0, 5).map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs font-medium text-foreground/70">
                          <CheckIcon size={14} weight="bold" className="text-emerald-600 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
