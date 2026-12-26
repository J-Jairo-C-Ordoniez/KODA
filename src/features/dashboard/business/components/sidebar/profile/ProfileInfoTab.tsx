"use client";

import { useEffect, useState, useRef } from "react";
import { useSession } from "next-auth/react";
import {
  CheckCircleIcon,
  SpinnerGapIcon,
  TrashIcon,
  UploadSimpleIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import Button from "@/shared/components/Button";
import UserAvatar from "@/shared/components/UserAvatar";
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

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  useEffect(() => {
    if (!tenantId) return;
    let cancelled = false;
    setIsLoading(true);
    setFeedback(null);

    fetchProfileApi(tenantId)
      .then((data) => {
        if (cancelled) return;
        setProfile(data);
        setName(data.name ?? "");
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setFeedback({
          type: "error",
          text: err instanceof Error ? err.message : "No se pudieron cargar tus datos.",
        });
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [tenantId]);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !tenantId) return;
    setIsUploadingAvatar(true);
    setFeedback(null);
    try {
      const { url } = await uploadAvatarApi(tenantId, file);
      setProfile((prev) => (prev ? { ...prev, avatar: url } : prev));
      setFeedback({ type: "success", text: "Foto de perfil actualizada." });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "No se pudo subir la foto.",
      });
    } finally {
      setIsUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemoveAvatar = async () => {
    if (!tenantId) return;
    setIsUploadingAvatar(true);
    setFeedback(null);
    try {
      await removeAvatarApi(tenantId);
      setProfile((prev) => (prev ? { ...prev, avatar: null } : prev));
      setFeedback({ type: "success", text: "Foto de perfil eliminada." });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "No se pudo quitar la foto.",
      });
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenantId || !name.trim()) return;
    setIsSaving(true);
    setFeedback(null);
    try {
      const updated = await updateProfileApi(tenantId, { name: name.trim() });
      setProfile(updated);
      setName(updated.name);
      setFeedback({
        type: "success",
        text: "Nombre actualizado. El cambio se reflejará en tu próximo inicio de sesión.",
      });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "No se pudieron guardar los cambios.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-primary/60 gap-2 text-sm font-medium">
        <SpinnerGapIcon size={18} className="animate-spin" />
        Cargando tu perfil...
      </div>
    );
  }

  const avatarSeed = profile?.email || profile?.name || "Usuario";
  const roleLabel = profile?.role ? ROLE_LABELS[profile.role] ?? profile.role : "Usuario";

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <header className="space-y-1">
        <h3 className="text-2xl font-bold tracking-tight text-primary">Datos personales</h3>
        <p className="text-sm font-medium text-foreground/55">
          Administra tu foto, nombre y verifica la información de tu cuenta.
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

      {/* Foto de perfil */}
      <div className="rounded-3xl border border-primary/10 bg-background p-5 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="shrink-0">
          <UserAvatar
            name={avatarSeed}
            src={profile?.avatar ?? undefined}
            size={64}
            shape="circle"
            interactive={false}
          />
        </div>
        <div className="flex-1 min-w-0 space-y-1">
          <p className="text-sm font-semibold text-primary">Foto de perfil</p>
          <p className="text-xs font-medium text-foreground/50">
            PNG, JPG o WebP (máx. 4 MB). Se recorta centrada en 320×320 px.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleAvatarChange}
            className="hidden"
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={isUploadingAvatar}
            onClick={() => fileInputRef.current?.click()}
          >
            {isUploadingAvatar ? (
              <>
                <SpinnerGapIcon size={15} className="animate-spin" />
                Subiendo...
              </>
            ) : (
              <>
                <UploadSimpleIcon size={15} weight="bold" />
                Cambiar foto
              </>
            )}
          </Button>
          {profile?.avatar && (
            <button
              type="button"
              disabled={isUploadingAvatar}
              onClick={handleRemoveAvatar}
              title="Quitar foto"
              className="p-2.5 rounded-full border border-primary/10 text-red-500 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-50"
            >
              <TrashIcon size={16} weight="bold" />
            </button>
          )}
        </div>
      </div>

      {/* Campos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-foreground/75">
            Nombre completo
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            minLength={2}
            maxLength={100}
            className="w-full rounded-2xl border border-primary/10 bg-background px-4 py-3 text-sm font-medium text-primary outline-none focus:border-primary/30 focus:ring-4 focus:ring-primary/5"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-foreground/75">
            Correo electrónico
          </label>
          <div className="flex items-center gap-2 rounded-2xl border border-primary/10 bg-primary/[0.025] px-4 py-3">
            <span className="flex-1 text-sm font-medium text-primary/75 truncate">
              {profile?.email}
            </span>
            {profile?.isVerified ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 shrink-0">
                <CheckCircleIcon size={13} weight="fill" />
                Verificado
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-700 shrink-0">
                <WarningCircleIcon size={13} weight="fill" />
                Sin verificar
              </span>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-foreground/75">
            Rol en el negocio
          </label>
          <div className="rounded-2xl border border-primary/10 bg-primary/[0.025] px-4 py-3 text-sm font-semibold text-primary">
            {roleLabel}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-foreground/75">
            Miembro desde
          </label>
          <div className="rounded-2xl border border-primary/10 bg-primary/[0.025] px-4 py-3 text-sm font-medium text-primary/75">
            {profile?.createdAt ? formatMemberSince(profile.createdAt) : "—"}
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-2 border-t border-primary/10">
        <Button type="submit" variant="primary" disabled={isSaving}>
          {isSaving ? (
            <>
              <SpinnerGapIcon size={16} className="animate-spin" />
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
