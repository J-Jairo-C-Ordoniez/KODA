"use client";

import {
  CalendarBlankIcon,
  CheckIcon,
  CrownSimpleIcon,
  SquaresFourIcon,
} from "@phosphor-icons/react";
import { formatCurrency } from "@/lib/formatters";
import AccountSectionHeader from "@/features/dashboard/business/components/sidebar/ui/AccountSectionHeader";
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
    <div className="space-y-6 pb-4">
      <AccountSectionHeader
        title="Plan actual."
        description="Impulsa tu negocio."
      />

      <section
        aria-labelledby="subscription-current-title"
        className="space-y-5 border-t border-primary/10 pt-7"
      >
        <header className="flex items-start gap-3">
          <CrownSimpleIcon
            size={24}
            weight="regular"
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-primary"
          />
          <div className="min-w-0">
            <h4
              id="subscription-current-title"
              className="text-base font-semibold leading-snug tracking-[-0.02em] text-primary sm:text-lg"
            >
              Tu suscripción
            </h4>
            <p className="mt-0.5 text-xs font-medium text-foreground/55 sm:text-sm">
              Estado actual, vigencia y beneficios incluidos en tu negocio.
            </p>
          </div>
        </header>

        {subscription ? (
          <div className="space-y-5 rounded-2xl border border-primary/15 bg-background p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h5 className="text-lg font-semibold tracking-[-0.02em] text-primary sm:text-xl">
                    {subscription.plan.name}
                  </h5>
                  {statusInfo && (
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusInfo.className}`}
                    >
                      {statusInfo.label}
                    </span>
                  )}
                </div>
                <p className="text-sm font-normal text-foreground/55">
                  {subscription.plan.description}
                </p>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-2xl font-semibold tracking-[-0.03em] text-primary tabular-nums">
                  {formatCurrency(subscription.plan.price)}
                </p>
                <p className="text-xs font-medium text-foreground/50">por {intervalLabel}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 border-t border-primary/10 pt-5 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-2xl border border-primary/10 bg-primary/[0.025] px-4 py-3.5">
                <CalendarBlankIcon
                  size={18}
                  weight="regular"
                  aria-hidden="true"
                  className="shrink-0 text-primary/60"
                />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-foreground/50">Inicio del período</p>
                  <p className="text-sm font-medium text-primary">
                    {formatDate(subscription.startDate)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-primary/10 bg-primary/[0.025] px-4 py-3.5">
                <CalendarBlankIcon
                  size={18}
                  weight="regular"
                  aria-hidden="true"
                  className="shrink-0 text-primary/60"
                />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-foreground/50">Vence el</p>
                  <p className="text-sm font-medium text-primary">
                    {formatDate(subscription.endDate)}
                    <span
                      className={`ml-2 text-xs font-medium ${
                        subscription.daysRemaining <= 5
                          ? "text-amber-700"
                          : "text-foreground/50"
                      }`}
                    >
                      {subscription.daysRemaining > 0
                        ? `(${subscription.daysRemaining} ${
                            subscription.daysRemaining === 1
                              ? "día restante"
                              : "días restantes"
                          })`
                        : subscription.daysRemaining === 0
                          ? "(vence hoy)"
                          : `(venció hace ${Math.abs(subscription.daysRemaining)}d)`}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {subscription.plan.feature.length > 0 && (
              <div className="space-y-3 border-t border-primary/10 pt-5">
                <p className="text-xs font-medium uppercase tracking-wider text-foreground/45">
                  Incluido en tu plan
                </p>
                <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {subscription.plan.feature.map((feat, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-sm font-normal text-foreground/75"
                    >
                      <CheckIcon
                        size={16}
                        weight="bold"
                        aria-hidden="true"
                        className="mt-0.5 shrink-0 text-emerald-600"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-1.5 rounded-2xl border border-dashed border-primary/15 bg-background/60 p-8 text-center">
            <p className="text-sm font-semibold text-primary sm:text-base">
              Sin suscripción activa
            </p>
            <p className="text-xs font-medium text-foreground/55 sm:text-sm">
              Tu negocio aún no tiene un plan asignado.
            </p>
          </div>
        )}
      </section>

      {plans.length > 0 && (
        <section
          aria-labelledby="subscription-plans-title"
          className="space-y-5 border-t border-primary/10 pt-8"
        >
          <header className="flex items-start gap-3">
            <SquaresFourIcon
              size={24}
              weight="regular"
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-primary"
            />
            <div className="min-w-0">
              <h4
                id="subscription-plans-title"
                className="text-base font-semibold leading-snug tracking-[-0.02em] text-primary sm:text-lg"
              >
                Planes disponibles
              </h4>
              <p className="mt-0.5 text-xs font-medium text-foreground/55 sm:text-sm">
                Para cambiar de plan o renovar, comunícate con el equipo de soporte de KODA.
              </p>
            </div>
          </header>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {plans.map((plan) => {
              const isCurrent = subscription?.plan.planId === plan.planId;
              const pInterval = INTERVAL_LABELS[plan.interval.toLowerCase()] ?? plan.interval;
              return (
                <article
                  key={plan.planId}
                  className={`flex flex-col gap-4 rounded-2xl border p-5 transition-all ${
                    isCurrent
                      ? "border-primary bg-background shadow-[0_10px_28px_rgba(9,9,11,0.06)]"
                      : "border-primary/10 bg-background/60"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 space-y-0.5">
                      <h5 className="text-sm font-semibold text-primary sm:text-base">
                        {plan.name}
                      </h5>
                      <p className="text-xs leading-relaxed text-foreground/55 sm:text-sm">
                        {plan.description}
                      </p>
                    </div>
                    {isCurrent && (
                      <span className="shrink-0 rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-background">
                        Actual
                      </span>
                    )}
                  </div>

                  <p className="text-xl font-semibold tracking-[-0.02em] text-primary tabular-nums">
                    {formatCurrency(plan.price)}
                    <span className="text-xs font-medium text-foreground/50">
                      {" "}
                      / {pInterval}
                    </span>
                  </p>

                  {plan.feature.length > 0 && (
                    <ul className="space-y-2 border-t border-primary/10 pt-3.5">
                      {plan.feature.slice(0, 5).map((feat, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs font-normal text-foreground/70 sm:text-sm"
                        >
                          <CheckIcon
                            size={14}
                            weight="bold"
                            aria-hidden="true"
                            className="mt-0.5 shrink-0 text-emerald-600"
                          />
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
