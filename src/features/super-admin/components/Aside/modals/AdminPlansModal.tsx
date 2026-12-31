"use client";

import { useState } from "react";
import {
  CheckCircleIcon,
  PencilSimpleIcon,
  PlusIcon,
  SpinnerGapIcon,
  StackIcon,
  TrashIcon,
  XIcon,
} from "@phosphor-icons/react";
import AccountDialog from "@/shared/components/dashboard-menu/account/AccountDialog";
import AccountSectionHeader from "@/shared/components/dashboard-menu/account/AccountSectionHeader";
import Button from "@/shared/components/Button";
import Toaster from "@/shared/components/Toaster";
import useToast from "@/shared/hooks/useToast";
import { usePlans } from "@/features/super-admin/hooks/usePlans";
import { formatCurrency } from "@/lib/formatters";

type TabId = "catalog" | "form";

interface AdminPlansModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const NAV_GROUPS: Array<{
  title: string;
  items: Array<{ id: TabId; label: string; icon: React.ElementType }>;
}> = [
  {
    title: "Suscripciones",
    items: [
      { id: "catalog", label: "Planes activos", icon: StackIcon },
      { id: "form", label: "Crear plan", icon: PlusIcon },
    ],
  },
];

const fieldLabelClass = "block text-sm font-medium leading-snug text-primary/80 sm:text-base";
const fieldInputClass =
  "w-full rounded-2xl border border-primary/15 bg-background px-4 py-3 text-base font-normal text-primary placeholder:text-foreground/40 outline-none transition-colors duration-200 focus:border-accent focus:ring-2 focus:ring-accent/20";

export default function AdminPlansModal({ isOpen, onClose }: AdminPlansModalProps) {
  const [activeTab, setActiveTab] = useState<TabId>("catalog");
  const { plans, isLoading, error, createPlan, updatePlan, deletePlan } = usePlans();
  const { toasts, showToast, removeToast } = useToast();

  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    interval: "mes",
    feature: [""],
  });

  const resetForm = () => {
    setEditingPlanId(null);
    setFormData({
      name: "",
      description: "",
      price: "",
      interval: "mes",
      feature: [""],
    });
  };

  const handleEdit = (plan: any) => {
    setEditingPlanId(plan.planId);
    setFormData({
      name: plan.name ?? "",
      description: plan.description ?? "",
      price: String(plan.price ?? ""),
      interval: plan.interval ?? "mes",
      feature: Array.isArray(plan.feature) && plan.feature.length > 0 ? plan.feature : [""],
    });
    setActiveTab("form");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const cleanFeatures = formData.feature.map((f) => f.trim()).filter(Boolean);
    const payload = { ...formData, feature: cleanFeatures };

    const res = editingPlanId
      ? await updatePlan(editingPlanId, payload)
      : await createPlan(payload);

    if (res.success) {
      showToast("success", editingPlanId ? "Plan actualizado." : "Plan creado.");
      resetForm();
      setActiveTab("catalog");
    } else {
      showToast("error", "No se pudo guardar el plan.", res.error);
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (planId: string, name: string) => {
    if (!confirm(`¿Seguro que deseas eliminar el plan "${name}"?`)) return;
    const res = await deletePlan(planId);
    if (res.success) {
      showToast("success", "Plan eliminado.");
    } else {
      showToast("error", "No se pudo eliminar el plan.", res.error);
    }
  };

  return (
    <AccountDialog
      title="Planes"
      isOpen={isOpen}
      onClose={onClose}
      groups={NAV_GROUPS}
      activeTab={activeTab}
      onTabChange={(tab) => {
        if (tab === "form" && activeTab !== "form") resetForm();
        setActiveTab(tab as TabId);
      }}
    >
      <Toaster toasts={toasts} removeToast={removeToast} />

      {activeTab === "catalog" && (
        <div className="space-y-6 pb-4">
          <AccountSectionHeader
            title="Planes."
            description="Precios y beneficios para cada negocio."
          />

          <div className="border-t border-primary/10 pt-6">
            {isLoading ? (
              <div className="flex items-center justify-center gap-2 py-16 text-sm font-medium text-foreground/60">
                <SpinnerGapIcon size={18} className="animate-spin text-primary" aria-hidden="true" />
                <span>Cargando planes...</span>
              </div>
            ) : error ? (
              <p className="rounded-2xl border border-red-500/20 bg-red-500/[0.04] px-4 py-3 text-sm font-medium text-red-700">
                {error}
              </p>
            ) : plans.length === 0 ? (
              <div className="space-y-4 py-12 text-center">
                <p className="text-base font-medium text-primary/70">Aún no hay planes creados.</p>
                <Button
                  type="button"
                  variant="dark"
                  shape="pill"
                  size="md"
                  onClick={() => {
                    resetForm();
                    setActiveTab("form");
                  }}
                >
                  Crear primer plan
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {plans.map((plan) => (
                  <article
                    key={plan.planId}
                    className="flex flex-col justify-between gap-5 rounded-3xl border border-primary/10 bg-background p-6 shadow-[0_10px_28px_rgba(9,9,11,0.04)]"
                  >
                    <div className="space-y-3">
                      <header className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h4 className="truncate text-lg font-semibold tracking-tight text-primary">
                            {plan.name}
                          </h4>
                          <p className="mt-1 text-sm leading-relaxed text-foreground/60">
                            {plan.description}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full bg-primary/6 px-2.5 py-0.5 text-xs font-semibold uppercase text-primary/75">
                          {plan.interval}
                        </span>
                      </header>

                      <p className="text-3xl font-semibold leading-none tracking-tight text-primary tabular-nums">
                        {formatCurrency(Number(plan.price ?? 0))}
                      </p>

                      {Array.isArray(plan.feature) && plan.feature.length > 0 && (
                        <ul className="space-y-1.5 border-t border-primary/8 pt-3">
                          {plan.feature.map((feat: string, idx: number) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 text-sm text-foreground/75"
                            >
                              <CheckCircleIcon
                                size={16}
                                weight="fill"
                                className="mt-0.5 shrink-0 text-emerald-600"
                                aria-hidden="true"
                              />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <footer className="flex items-center justify-end gap-1.5 border-t border-primary/8 pt-3">
                      <button
                        type="button"
                        onClick={() => handleEdit(plan)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium text-foreground/75 transition-colors hover:bg-primary/8 hover:text-primary"
                      >
                        <PencilSimpleIcon size={16} aria-hidden="true" />
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(plan.planId, plan.name)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-500/10"
                      >
                        <TrashIcon size={16} aria-hidden="true" />
                        Eliminar
                      </button>
                    </footer>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "form" && (
        <form onSubmit={handleSubmit} className="space-y-6 pb-4">
          <AccountSectionHeader
            title={editingPlanId ? "Editar plan." : "Nuevo plan."}
            description="Define precio, intervalo y beneficios."
          />

          <div className="space-y-5 border-t border-primary/10 pt-6">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="admin-plan-name" className={fieldLabelClass}>
                  Nombre del plan
                </label>
                <input
                  id="admin-plan-name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ej. Básico, Pro, Premium"
                  className={fieldInputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="admin-plan-price" className={fieldLabelClass}>
                  Precio
                </label>
                <input
                  id="admin-plan-price"
                  type="number"
                  required
                  min={0}
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="0"
                  className={fieldInputClass}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-plan-desc" className={fieldLabelClass}>
                Descripción corta
              </label>
              <textarea
                id="admin-plan-desc"
                rows={2}
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe brevemente el plan..."
                className={`${fieldInputClass} resize-none`}
              />
            </div>

            <div className="space-y-2">
              <span className={fieldLabelClass}>Intervalo de cobro</span>
              <div className="flex gap-3">
                {(["mes", "anual"] as const).map((opt) => {
                  const active = formData.interval === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setFormData({ ...formData, interval: opt })}
                      className={`flex-1 cursor-pointer rounded-full border py-2.5 text-sm font-semibold transition-colors ${
                        active
                          ? "border-primary bg-primary text-background"
                          : "border-primary/15 bg-background text-foreground/75 hover:bg-primary/6"
                      }`}
                    >
                      {opt === "mes" ? "Mensual" : "Anual"}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className={fieldLabelClass}>Beneficios</span>
                <button
                  type="button"
                  onClick={() =>
                    setFormData({ ...formData, feature: [...formData.feature, ""] })
                  }
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-sm font-medium text-primary transition-colors hover:bg-primary/8"
                >
                  <PlusIcon size={15} aria-hidden="true" />
                  Añadir
                </button>
              </div>
              <div className="space-y-2.5">
                {formData.feature.map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={feat}
                      onChange={(e) => {
                        const next = [...formData.feature];
                        next[idx] = e.target.value;
                        setFormData({ ...formData, feature: next });
                      }}
                      placeholder="Ej. Soporte prioritario"
                      className={fieldInputClass}
                    />
                    {formData.feature.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            feature: formData.feature.filter((_, i) => i !== idx),
                          })
                        }
                        aria-label="Quitar beneficio"
                        className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground/50 transition-colors hover:bg-red-500/10 hover:text-red-600"
                      >
                        <XIcon size={16} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-primary/10 pt-6">
            <Button
              type="button"
              variant="outline"
              shape="pill"
              size="lg"
              onClick={() => {
                resetForm();
                setActiveTab("catalog");
              }}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="dark" shape="pill" size="lg" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <SpinnerGapIcon size={16} className="animate-spin" aria-hidden="true" />
                  Guardando...
                </>
              ) : editingPlanId ? (
                "Guardar cambios"
              ) : (
                "Crear plan"
              )}
            </Button>
          </div>
        </form>
      )}
    </AccountDialog>
  );
}
