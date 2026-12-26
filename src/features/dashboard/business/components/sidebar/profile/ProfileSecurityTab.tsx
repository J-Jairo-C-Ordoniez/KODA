"use client";

import { useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { SignOutIcon, SpinnerGapIcon } from "@phosphor-icons/react";
import Button from "@/shared/components/Button";
import {
  changePasswordApi,
  revokeAllSessionsApi,
} from "@/features/dashboard/business/api/profile.api";

export default function ProfileSecurityTab() {
  const { data: session } = useSession();
  const tenantId = session?.user?.tenantId;

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isRevoking, setIsRevoking] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenantId) return;
    setFeedback(null);

    if (newPassword !== confirmPassword) {
      setFeedback({ type: "error", text: "Las contraseñas nuevas no coinciden." });
      return;
    }

    setIsSaving(true);
    try {
      await changePasswordApi(tenantId, {
        currentPassword,
        newPassword,
        confirmPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setFeedback({ type: "success", text: "Contraseña actualizada correctamente." });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "No se pudo cambiar la contraseña.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleRevokeSessions = async () => {
    if (!tenantId) return;
    setIsRevoking(true);
    setFeedback(null);
    try {
      await revokeAllSessionsApi(tenantId);
      await signOut({ callbackUrl: "/auth/login" });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "No se pudieron cerrar las sesiones.",
      });
      setIsRevoking(false);
    }
  };

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h3 className="text-2xl font-bold tracking-tight text-primary">Seguridad</h3>
        <p className="text-sm font-medium text-foreground/55">
          Actualiza tu contraseña y controla las sesiones activas de tu cuenta.
        </p>
      </header>

      {feedback && (
        <div
          className={`rounded-2xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-700"
              : "border-red-500/25 bg-red-500/10 text-red-600"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Cambio de contraseña */}
      <form
        onSubmit={handleChangePassword}
        className="rounded-3xl border border-primary/10 bg-background p-5 sm:p-6 space-y-4"
      >
        <div>
          <h4 className="text-base font-bold text-primary">Cambiar contraseña</h4>
          <p className="text-xs font-medium text-foreground/50">
            Usa al menos 8 caracteres combinando letras y números.
          </p>
        </div>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-foreground/75">
              Contraseña actual
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full rounded-2xl border border-primary/10 bg-background px-4 py-3 text-sm font-medium text-primary outline-none focus:border-primary/30 focus:ring-4 focus:ring-primary/5"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-foreground/75">
                Nueva contraseña
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full rounded-2xl border border-primary/10 bg-background px-4 py-3 text-sm font-medium text-primary outline-none focus:border-primary/30 focus:ring-4 focus:ring-primary/5"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-foreground/75">
                Confirmar nueva contraseña
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full rounded-2xl border border-primary/10 bg-background px-4 py-3 text-sm font-medium text-primary outline-none focus:border-primary/30 focus:ring-4 focus:ring-primary/5"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button type="submit" variant="primary" size="sm" disabled={isSaving}>
            {isSaving ? (
              <>
                <SpinnerGapIcon size={15} className="animate-spin" />
                Actualizando...
              </>
            ) : (
              "Actualizar contraseña"
            )}
          </Button>
        </div>
      </form>

      {/* Sesiones activas */}
      <section className="rounded-3xl border border-red-500/20 bg-red-500/[0.03] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h4 className="text-base font-bold text-primary">Cerrar sesión en todos los dispositivos</h4>
          <p className="text-xs font-medium text-foreground/55 max-w-md">
            Invalida tu sesión en este y otros dispositivos donde hayas iniciado sesión. Tendrás que volver a ingresar.
          </p>
        </div>

        <button
          type="button"
          disabled={isRevoking}
          onClick={handleRevokeSessions}
          className="inline-flex items-center justify-center gap-2 shrink-0 rounded-full border border-red-500/30 bg-background px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-50"
        >
          {isRevoking ? (
            <SpinnerGapIcon size={16} className="animate-spin" />
          ) : (
            <SignOutIcon size={16} weight="bold" />
          )}
          <span>{isRevoking ? "Cerrando..." : "Cerrar sesiones"}</span>
        </button>
      </section>
    </div>
  );
}
