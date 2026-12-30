"use client";

import { useState } from "react";
import { signOut, useSession } from "next-auth/react";
import {
  DevicesIcon,
  EyeIcon,
  EyeSlashIcon,
  KeyIcon,
  SignOutIcon,
  SpinnerGapIcon,
} from "@phosphor-icons/react";
import Button from "@/shared/components/Button";
import AccountSectionHeader from "@/features/dashboard/business/components/sidebar/ui/AccountSectionHeader";
import Toaster from "@/shared/components/Toaster";
import useToast from "@/shared/hooks/useToast";
import {
  changePasswordApi,
  revokeAllSessionsApi,
} from "@/features/dashboard/business/api/profile.api";

const fieldLabelClass = "block text-sm font-medium leading-snug text-primary/80 sm:text-base";
const fieldInputClass =
  "w-full rounded-2xl border border-primary/15 bg-background px-4 py-3.5 pr-12 text-base font-normal text-primary placeholder:text-foreground/40 outline-none transition-colors duration-200 focus:border-accent focus:ring-2 focus:ring-accent/20";

export default function ProfileSecurityTab() {
  const { data: session } = useSession();
  const tenantId = session?.user?.tenantId;
  const { toasts, showToast, removeToast } = useToast();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isRevoking, setIsRevoking] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenantId) return;

    if (newPassword !== confirmPassword) {
      showToast("error", "Las contraseñas nuevas no coinciden.");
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
      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
      showToast(
        "success",
        "Contraseña actualizada.",
        "Tu cuenta ahora usa la nueva contraseña."
      );
    } catch (err: unknown) {
      showToast(
        "error",
        "No se pudo cambiar la contraseña.",
        err instanceof Error ? err.message : undefined
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleRevokeSessions = async () => {
    if (!tenantId) return;
    setIsRevoking(true);
    try {
      await revokeAllSessionsApi(tenantId);
      await signOut({ callbackUrl: "/auth/login" });
    } catch (err: unknown) {
      showToast(
        "error",
        "No se pudieron cerrar las sesiones.",
        err instanceof Error ? err.message : undefined
      );
      setIsRevoking(false);
    }
  };

  return (
    <div className="space-y-6 pb-4">
      <Toaster toasts={toasts} removeToast={removeToast} />
      <AccountSectionHeader
        title="Seguridad."
        description="Protege lo que te importa."
      />

      <form
        onSubmit={handleChangePassword}
        className="space-y-5 border-t border-primary/10 pt-7"
      >
        <header className="flex items-start gap-3">
          <KeyIcon
            size={24}
            weight="regular"
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-primary"
          />
          <div className="min-w-0">
            <h4
              id="security-password-title"
              className="text-base font-semibold leading-snug tracking-[-0.02em] text-primary sm:text-lg"
            >
              Cambiar contraseña
            </h4>
            <p className="mt-0.5 text-xs font-medium text-foreground/55 sm:text-sm">
              Usa al menos 8 caracteres combinando letras y números.
            </p>
          </div>
        </header>

        <fieldset
          aria-labelledby="security-password-title"
          className="space-y-5"
          disabled={isSaving}
        >
          <legend className="sr-only">Cambiar contraseña</legend>

          <div className="space-y-1.5">
            <label htmlFor="security-current-password" className={fieldLabelClass}>
              Contraseña actual
            </label>
            <div className="relative">
              <input
                id="security-current-password"
                type={showCurrent ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                autoComplete="current-password"
                placeholder="Ingresa tu contraseña actual"
                className={fieldInputClass}
              />
              <button
                type="button"
                onClick={() => setShowCurrent((prev) => !prev)}
                aria-label={showCurrent ? "Ocultar contraseña actual" : "Mostrar contraseña actual"}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1.5 text-foreground/45 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {showCurrent ? (
                  <EyeSlashIcon size={18} weight="regular" aria-hidden="true" />
                ) : (
                  <EyeIcon size={18} weight="regular" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="security-new-password" className={fieldLabelClass}>
                Nueva contraseña
              </label>
              <div className="relative">
                <input
                  id="security-new-password"
                  type={showNew ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Mínimo 8 caracteres"
                  className={fieldInputClass}
                />
                <button
                  type="button"
                  onClick={() => setShowNew((prev) => !prev)}
                  aria-label={showNew ? "Ocultar nueva contraseña" : "Mostrar nueva contraseña"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1.5 text-foreground/45 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {showNew ? (
                    <EyeSlashIcon size={18} weight="regular" aria-hidden="true" />
                  ) : (
                    <EyeIcon size={18} weight="regular" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="security-confirm-password" className={fieldLabelClass}>
                Confirmar nueva contraseña
              </label>
              <div className="relative">
                <input
                  id="security-confirm-password"
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Repite la nueva contraseña"
                  className={fieldInputClass}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={
                    showConfirm
                      ? "Ocultar confirmación de contraseña"
                      : "Mostrar confirmación de contraseña"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1.5 text-foreground/45 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {showConfirm ? (
                    <EyeSlashIcon size={18} weight="regular" aria-hidden="true" />
                  ) : (
                    <EyeIcon size={18} weight="regular" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </fieldset>

        <div className="flex justify-end pt-1">
          <Button type="submit" variant="dark" size="lg" shape="pill" disabled={isSaving}>
            {isSaving ? (
              <>
                <SpinnerGapIcon size={16} className="animate-spin" aria-hidden="true" />
                Actualizando...
              </>
            ) : (
              "Actualizar contraseña"
            )}
          </Button>
        </div>
      </form>

      <section
        aria-labelledby="security-sessions-title"
        className="space-y-5 border-t border-primary/10 pt-8"
      >
        <header className="flex items-start gap-3">
          <DevicesIcon
            size={24}
            weight="regular"
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-primary"
          />
          <div className="min-w-0">
            <h4
              id="security-sessions-title"
              className="text-base font-semibold leading-snug tracking-[-0.02em] text-primary sm:text-lg"
            >
              Sesiones activas
            </h4>
            <p className="mt-0.5 text-xs font-medium text-foreground/55 sm:text-sm">
              Cierra el acceso en todos los dispositivos vinculados a tu cuenta.
            </p>
          </div>
        </header>

        <div className="flex flex-col gap-4 rounded-2xl border border-red-500/20 bg-red-500/[0.03] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-primary sm:text-base">
              Cerrar sesión en todos los dispositivos
            </p>
            <p className="max-w-md text-xs leading-relaxed text-foreground/55 sm:text-sm">
              Invalida tu sesión en este y otros dispositivos donde hayas iniciado sesión. Tendrás que volver a ingresar.
            </p>
          </div>

          <button
            type="button"
            disabled={isRevoking}
            onClick={handleRevokeSessions}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-red-500/30 bg-background px-5 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isRevoking ? (
              <SpinnerGapIcon size={16} className="animate-spin" aria-hidden="true" />
            ) : (
              <SignOutIcon size={16} weight="regular" aria-hidden="true" />
            )}
            <span>{isRevoking ? "Cerrando..." : "Cerrar sesiones"}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
