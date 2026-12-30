"use client";

import { useEffect, useState, useRef } from "react";
import { useSession } from "next-auth/react";
import {
  CameraIcon,
  CheckCircleIcon,
  IdentificationCardIcon,
  SpinnerGapIcon,
  TrashIcon,
  UploadSimpleIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import Button from "@/shared/components/Button";
import UserAvatar from "@/shared/components/UserAvatar";
import AccountSectionHeader from "@/features/dashboard/business/components/sidebar/ui/AccountSectionHeader";
import Toaster from "@/shared/components/Toaster";
import useToast from "@/shared/hooks/useToast";
import {
  fetchProfileApi,
  removeAvatarApi,
  updateProfileApi,
  uploadAvatarApi,
  type ProfileData,
} from "@/features/dashboard/business/api/profile.api";

const ROLE_LABELS: Record<string, string> = {
  admin: "Propietario",
  employee: "Vendedor",
  superAdmin: "Super Admin",
};

const SUPPORTED_AVATAR_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_AVATAR_SIZE_BYTES = 4 * 1024 * 1024;

const fieldLabelClass = "block text-sm font-medium leading-snug text-primary/80 sm:text-base";
const fieldInputClass =
  "w-full rounded-2xl border border-primary/15 bg-background px-4 py-3.5 text-base font-normal text-primary placeholder:text-foreground/40 outline-none transition-colors duration-200 focus:border-accent focus:ring-2 focus:ring-accent/20";
const readOnlyFieldClass =
  "flex min-h-[54px] w-full items-center gap-2 rounded-2xl border border-primary/10 bg-primary/[0.025] px-4 py-3.5 text-base font-normal text-primary/75";

function formatMemberSince(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-CO", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export default function ProfileInfoTab() {
  const { data: session } = useSession();
  const tenantId = session?.user?.tenantId;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toasts, showToast, removeToast } = useToast();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isAvatarDragActive, setIsAvatarDragActive] = useState(false);

  useEffect(() => {
    if (!tenantId) return;
    let cancelled = false;
    setIsLoading(true);

    fetchProfileApi(tenantId)
      .then((data) => {
        if (cancelled) return;
        setProfile(data);
        setName(data.name ?? "");
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        showToast(
          "error",
          "No se pudieron cargar tus datos.",
          err instanceof Error ? err.message : undefined
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [showToast, tenantId]);

  const uploadAvatar = async (file: File) => {
    if (!tenantId) return;
    if (!SUPPORTED_AVATAR_TYPES.includes(file.type)) {
      showToast("warning", "Elige una imagen PNG, JPG o WebP.");
      return;
    }
    if (file.size > MAX_AVATAR_SIZE_BYTES) {
      showToast("warning", "La imagen debe pesar máximo 4 MB.");
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const { url } = await uploadAvatarApi(tenantId, file);
      setProfile((prev) => (prev ? { ...prev, avatar: url } : prev));
      showToast("success", "Foto de perfil actualizada.");
    } catch (err: unknown) {
      showToast(
        "error",
        "No se pudo subir la foto.",
        err instanceof Error ? err.message : undefined
      );
    } finally {
      setIsUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await uploadAvatar(file);
  };

  const handleAvatarDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsAvatarDragActive(false);
    const file = event.dataTransfer.files?.[0];
    if (file) await uploadAvatar(file);
  };

  const handleRemoveAvatar = async () => {
    if (!tenantId) return;
    setIsUploadingAvatar(true);
    try {
      await removeAvatarApi(tenantId);
      setProfile((prev) => (prev ? { ...prev, avatar: null } : prev));
      showToast("success", "Foto de perfil eliminada.");
    } catch (err: unknown) {
      showToast(
        "error",
        "No se pudo quitar la foto.",
        err instanceof Error ? err.message : undefined
      );
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!tenantId || !trimmedName) return;
    setIsSaving(true);
    try {
      const updated = await updateProfileApi(tenantId, { name: trimmedName });
      setProfile(updated);
      setName(updated.name);
      showToast(
        "success",
        "Cambios guardados.",
        "El nuevo nombre se reflejará en tu próximo inicio de sesión."
      );
    } catch (err: unknown) {
      showToast(
        "error",
        "No se pudieron guardar los cambios.",
        err instanceof Error ? err.message : undefined
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-sm font-medium text-foreground/60">
        <SpinnerGapIcon size={18} className="animate-spin text-primary" aria-hidden="true" />
        <span>Cargando tu perfil...</span>
      </div>
    );
  }

  const avatarSeed = profile?.email || profile?.name || "Usuario";
  const roleLabel = profile?.role ? ROLE_LABELS[profile.role] ?? profile.role : "Usuario";

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-4">
      <Toaster toasts={toasts} removeToast={removeToast} />
      <AccountSectionHeader
        title="Datos personales."
        description="Lo esencial, siempre actualizado."
      />

      <section
        aria-labelledby="profile-avatar-title"
        className="space-y-5 border-t border-primary/10 pt-7"
      >
        <header className="flex items-start gap-3">
          <CameraIcon
            size={24}
            weight="regular"
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-primary"
          />
          <div className="min-w-0">
            <h4
              id="profile-avatar-title"
              className="text-base font-semibold leading-snug tracking-[-0.02em] text-primary sm:text-lg"
            >
              Foto de perfil
            </h4>
            <p className="mt-0.5 text-xs font-medium text-foreground/55 sm:text-sm">
              PNG, JPG o WebP (máx. 4 MB). Se recorta centrada en 320 × 320 px.
            </p>
          </div>
        </header>

        <div
          onDragEnter={(event) => {
            event.preventDefault();
            setIsAvatarDragActive(true);
          }}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={(event) => {
            if (event.currentTarget === event.target) setIsAvatarDragActive(false);
          }}
          onDrop={handleAvatarDrop}
          className={`flex flex-col items-start gap-5 rounded-2xl border border-dashed p-5 transition-colors sm:flex-row sm:items-center ${
            isAvatarDragActive
              ? "border-accent bg-accent/[0.04]"
              : "border-primary/15 bg-background/60"
          }`}
        >
          <div className="shrink-0">
            <UserAvatar
              name={avatarSeed}
              src={profile?.avatar ?? undefined}
              size={84}
              shape="circle"
              interactive={false}
            />
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <p className="text-sm font-semibold text-primary sm:text-base">
                {profile?.avatar ? "Tu foto actual" : "Agrega una foto de perfil"}
              </p>
              <p className="mt-0.5 text-xs text-foreground/55 sm:text-sm">
                Arrastra una imagen aquí o selecciónala desde tu equipo.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleAvatarChange}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="md"
                shape="pill"
                disabled={isUploadingAvatar}
                onClick={() => fileInputRef.current?.click()}
                className="gap-2"
              >
                {isUploadingAvatar ? (
                  <>
                    <SpinnerGapIcon size={15} className="animate-spin" aria-hidden="true" />
                    Subiendo...
                  </>
                ) : (
                  <>
                    <UploadSimpleIcon size={15} weight="regular" aria-hidden="true" />
                    {profile?.avatar ? "Cambiar foto" : "Seleccionar foto"}
                  </>
                )}
              </Button>

              {profile?.avatar && (
                <button
                  type="button"
                  disabled={isUploadingAvatar}
                  onClick={handleRemoveAvatar}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-red-500/20 bg-background px-4 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <TrashIcon size={15} weight="regular" aria-hidden="true" />
                  Quitar
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="profile-info-title"
        className="space-y-5 border-t border-primary/10 pt-8"
      >
        <header className="flex items-start gap-3">
          <IdentificationCardIcon
            size={24}
            weight="regular"
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-primary"
          />
          <div className="min-w-0">
            <h4
              id="profile-info-title"
              className="text-base font-semibold leading-snug tracking-[-0.02em] text-primary sm:text-lg"
            >
              Información de tu cuenta
            </h4>
            <p className="mt-0.5 text-xs font-medium text-foreground/55 sm:text-sm">
              Tu nombre visible y los datos asociados a tu acceso.
            </p>
          </div>
        </header>

        <fieldset className="grid grid-cols-1 gap-5 md:grid-cols-2" disabled={isSaving}>
          <legend className="sr-only">Información de tu cuenta</legend>

          <div className="space-y-1.5">
            <label htmlFor="profile-full-name" className={fieldLabelClass}>
              Nombre completo
            </label>
            <input
              id="profile-full-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
              maxLength={100}
              placeholder="Ej: Laura Martínez"
              className={fieldInputClass}
            />
          </div>

          <div className="space-y-1.5">
            <span className={fieldLabelClass}>Correo electrónico</span>
            <div className={readOnlyFieldClass}>
              <span className="min-w-0 flex-1 truncate">{profile?.email || "—"}</span>
              {profile?.isVerified ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  <CheckCircleIcon size={13} weight="fill" aria-hidden="true" />
                  Verificado
                </span>
              ) : (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                  <WarningCircleIcon size={13} weight="fill" aria-hidden="true" />
                  Sin verificar
                </span>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className={fieldLabelClass}>Rol en el negocio</span>
            <div className={`${readOnlyFieldClass} font-medium text-primary`}>{roleLabel}</div>
          </div>

          <div className="space-y-1.5">
            <span className={fieldLabelClass}>Miembro desde</span>
            <div className={readOnlyFieldClass}>
              {profile?.createdAt ? formatMemberSince(profile.createdAt) : "—"}
            </div>
          </div>
        </fieldset>
      </section>

      <div className="flex justify-end border-t border-primary/10 pt-6">
        <Button type="submit" variant="dark" size="lg" shape="pill" disabled={isSaving}>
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
  );
}
