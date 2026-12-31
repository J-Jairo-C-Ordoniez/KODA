"use client";

import { useEffect, useState } from "react";
import { FileTextIcon, SpinnerGapIcon } from "@phosphor-icons/react";
import AccountDialog from "@/shared/components/dashboard-menu/account/AccountDialog";
import AccountSectionHeader from "@/shared/components/dashboard-menu/account/AccountSectionHeader";
import Button from "@/shared/components/Button";
import Toaster from "@/shared/components/Toaster";
import useToast from "@/shared/hooks/useToast";
import { useManagePolicies } from "@/features/super-admin/hooks/useManagePolicies";

type TabId = "policies";

interface AdminLegalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const NAV_GROUPS: Array<{
  title: string;
  items: Array<{ id: TabId; label: string; icon: React.ElementType }>;
}> = [
  {
    title: "Documentos",
    items: [{ id: "policies", label: "Políticas y términos", icon: FileTextIcon }],
  },
];

const fieldLabelClass = "block text-sm font-medium leading-snug text-primary/80 sm:text-base";
const fieldInputClass =
  "w-full rounded-2xl border border-primary/15 bg-background px-4 py-3 text-base font-normal text-primary placeholder:text-foreground/40 outline-none transition-colors duration-200 focus:border-accent focus:ring-2 focus:ring-accent/20";

export default function AdminLegalModal({ isOpen, onClose }: AdminLegalModalProps) {
  const [activeTab, setActiveTab] = useState<TabId>("policies");
  const { policy, isLoading, isSaving, error, fetchPolicy, savePolicy } = useManagePolicies();
  const { toasts, showToast, removeToast } = useToast();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  useEffect(() => {
    if (isOpen) {
      void fetchPolicy();
    }
  }, [isOpen, fetchPolicy]);

  useEffect(() => {
    if (!policy) return;
    const p = policy as { title?: string; content?: string };
    setTitle(p.title ?? "");
    setContent(p.content ?? "");
  }, [policy]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await savePolicy({ title: title.trim(), content });
    if (res.success) {
      showToast("success", "Políticas actualizadas.");
    } else {
      showToast("error", "No se pudieron guardar las políticas.", res.error);
    }
  };

  return (
    <AccountDialog
      title="Legal"
      isOpen={isOpen}
      onClose={onClose}
      groups={NAV_GROUPS}
      activeTab={activeTab}
      onTabChange={(tab) => setActiveTab(tab as TabId)}
    >
      <Toaster toasts={toasts} removeToast={removeToast} />

      <form onSubmit={handleSave} className="space-y-6 pb-4">
        <AccountSectionHeader
          title="Legal."
          description="Términos, privacidad y documentos de la plataforma."
        />

        <div className="space-y-5 border-t border-primary/10 pt-6">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-sm font-medium text-foreground/60">
              <SpinnerGapIcon size={18} className="animate-spin text-primary" aria-hidden="true" />
              <span>Cargando documentos...</span>
            </div>
          ) : error ? (
            <p className="rounded-2xl border border-red-500/20 bg-red-500/[0.04] px-4 py-3 text-sm font-medium text-red-700">
              {error}
            </p>
          ) : (
            <>
              <div className="space-y-1.5">
                <label htmlFor="admin-legal-title" className={fieldLabelClass}>
                  Título del documento
                </label>
                <input
                  id="admin-legal-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej. Términos y condiciones"
                  className={fieldInputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="admin-legal-content" className={fieldLabelClass}>
                  Contenido
                </label>
                <textarea
                  id="admin-legal-content"
                  rows={12}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Escribe aquí las políticas y condiciones de uso..."
                  className={`${fieldInputClass} resize-y font-mono text-sm leading-relaxed`}
                />
              </div>
            </>
          )}
        </div>

        <div className="flex justify-end border-t border-primary/10 pt-6">
          <Button type="submit" variant="dark" shape="pill" size="lg" disabled={isSaving || isLoading}>
            {isSaving ? (
              <>
                <SpinnerGapIcon size={16} className="animate-spin" aria-hidden="true" />
                Guardando...
              </>
            ) : (
              "Guardar cambios"
            )}
          </Button>
        </div>
      </form>
    </AccountDialog>
  );
}
