"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import {
  CheckIcon,
  CopyIcon,
  SpinnerGapIcon,
  UploadSimpleIcon,
  StorefrontIcon,
} from "@phosphor-icons/react";
import Button from "@/shared/components/Button";
import {
  fetchTenantSettingsApi,
  updateTenantSettingsApi,
  uploadTenantLogoApi,
} from "@/features/dashboard/business/api/settings.api";

export default function StoreIdentityTab() {
  const { data: session } = useSession();
  const tenantId = session?.user?.tenantId;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const [businessName, setBusinessName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("ropa");
  const [whatsApp, setWhatsApp] = useState("");
  const [slug, setSlug] = useState("");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [instagram, setInstagram] = useState("");
  const [facebook, setFacebook] = useState("");
  const [tiktok, setTiktok] = useState("");

  useEffect(() => {
    if (!tenantId) return;
    let cancelled = false;
    setIsLoading(true);
    setFeedback(null);

    fetchTenantSettingsApi(tenantId)
      .then((data) => {
        if (cancelled) return;
        if (data.tenant) {
          setBusinessName(data.tenant.businessName ?? "");
          setDescription(data.tenant.description ?? "");
          setType(data.tenant.type ?? "ropa");
          setWhatsApp(data.tenant.whatsApp?.trim() ?? "");
          setSlug(data.tenant.slug ?? "");
        }
        if (data.aboutUs) {
          setLogoUrl(data.aboutUs.logo ?? null);
          const links = data.aboutUs.socialLinks ?? {};
          setInstagram(links.instagram ?? "");
          setFacebook(links.facebook ?? "");
          setTiktok(links.tiktok ?? "");
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setFeedback({
          type: "error",
          text: err instanceof Error ? err.message : "No se pudieron cargar los datos.",
        });
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [tenantId]);

  const handleCopySlug = async () => {
    if (!slug) return;
    const url = `${window.location.origin}/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !tenantId) return;
    setIsUploadingLogo(true);
    setFeedback(null);
    try {
      const { url } = await uploadTenantLogoApi(tenantId, file);
      setLogoUrl(url);
      setFeedback({ type: "success", text: "Logo actualizado correctamente." });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "No se pudo subir el logo.",
      });
    } finally {
      setIsUploadingLogo(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenantId) return;
    setIsSaving(true);
    setFeedback(null);
    try {
      await updateTenantSettingsApi(tenantId, {
        businessName: businessName.trim(),
        description: description.trim(),
        type: type.trim(),
        whatsApp: whatsApp.trim(),
        slug: slug.trim(),
        socialLinks: {
          instagram: instagram.trim(),
          facebook: facebook.trim(),
          tiktok: tiktok.trim(),
        },
      });
      setFeedback({ type: "success", text: "Datos de la tienda guardados." });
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
        Cargando datos de tu tienda...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <header className="space-y-1">
        <h3 className="text-2xl font-bold tracking-tight text-primary">Identidad de tienda</h3>
        <p className="text-sm font-medium text-foreground/55">
          Actualiza el nombre, logo, WhatsApp, enlace público y redes de tu negocio.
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

      {/* Logo */}
      <div className="rounded-3xl border border-primary/10 bg-background p-5 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="relative h-18 w-18 shrink-0 rounded-2xl border border-primary/10 bg-primary/[0.03] overflow-hidden flex items-center justify-center">
          {logoUrl ? (
            <Image
              src={logoUrl}
              alt={businessName || "Logo de la tienda"}
              fill
              sizes="72px"
              className="object-contain p-1.5"
            />
          ) : (
            <StorefrontIcon size={28} className="text-primary/35" />
          )}
        </div>
        <div className="flex-1 min-w-0 space-y-1">
          <p className="text-sm font-semibold text-primary">Logo del negocio</p>
          <p className="text-xs font-medium text-foreground/50">
            PNG, JPG o WebP. Se ajusta automáticamente a 400×400 px.
          </p>
        </div>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleLogoChange}
            className="hidden"
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={isUploadingLogo}
            onClick={() => fileInputRef.current?.click()}
          >
            {isUploadingLogo ? (
              <>
                <SpinnerGapIcon size={15} className="animate-spin" />
                Subiendo...
              </>
            ) : (
              <>
                <UploadSimpleIcon size={15} weight="bold" />
                Cambiar logo
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Información general */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-foreground/75">
            Nombre comercial
          </label>
          <input
            type="text"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            required
            maxLength={100}
            className="w-full rounded-2xl border border-primary/10 bg-background px-4 py-3 text-sm font-medium text-primary outline-none focus:border-primary/30 focus:ring-4 focus:ring-primary/5"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-foreground/75">
            WhatsApp (10 dígitos)
          </label>
          <input
            type="tel"
            value={whatsApp}
            onChange={(e) => setWhatsApp(e.target.value.replace(/\D/g, "").slice(0, 10))}
            required
            maxLength={10}
            placeholder="3001234567"
            className="w-full rounded-2xl border border-primary/10 bg-background px-4 py-3 text-sm font-medium text-primary outline-none focus:border-primary/30 focus:ring-4 focus:ring-primary/5"
          />
        </div>

        <div className="space-y-1.5 md:col-span-2">
          <label className="block text-sm font-medium text-foreground/75">
            Descripción corta
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="Cuéntales a tus clientes qué vende tu tienda..."
            className="w-full rounded-2xl border border-primary/10 bg-background px-4 py-3 text-sm font-medium text-primary outline-none resize-none focus:border-primary/30 focus:ring-4 focus:ring-primary/5"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-foreground/75">
            Tipo de negocio
          </label>
          <input
            type="text"
            value={type}
            onChange={(e) => setType(e.target.value)}
            maxLength={50}
            placeholder="ropa, calzado, accesorios..."
            className="w-full rounded-2xl border border-primary/10 bg-background px-4 py-3 text-sm font-medium text-primary outline-none focus:border-primary/30 focus:ring-4 focus:ring-primary/5"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-foreground/75">
            Enlace público (slug)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
              maxLength={50}
              className="flex-1 rounded-2xl border border-primary/10 bg-background px-4 py-3 text-sm font-medium text-primary outline-none focus:border-primary/30 focus:ring-4 focus:ring-primary/5"
            />
            <button
              type="button"
              onClick={handleCopySlug}
              title="Copiar enlace de la tienda"
              className="h-11 w-11 shrink-0 rounded-2xl border border-primary/10 bg-background flex items-center justify-center text-primary/70 hover:bg-primary/5 hover:text-primary transition-colors cursor-pointer"
            >
              {copied ? <CheckIcon size={18} weight="bold" className="text-emerald-600" /> : <CopyIcon size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* Redes sociales */}
      <div className="space-y-3 pt-2 border-t border-primary/10">
        <h4 className="text-sm font-bold text-primary/80">Redes sociales</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-foreground/60">Instagram</label>
            <input
              type="text"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              placeholder="@tutienda"
              className="w-full rounded-2xl border border-primary/10 bg-background px-4 py-2.5 text-sm font-medium text-primary outline-none focus:border-primary/30 focus:ring-4 focus:ring-primary/5"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-foreground/60">Facebook</label>
            <input
              type="text"
              value={facebook}
              onChange={(e) => setFacebook(e.target.value)}
              placeholder="facebook.com/tutienda"
              className="w-full rounded-2xl border border-primary/10 bg-background px-4 py-2.5 text-sm font-medium text-primary outline-none focus:border-primary/30 focus:ring-4 focus:ring-primary/5"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-foreground/60">TikTok</label>
            <input
              type="text"
              value={tiktok}
              onChange={(e) => setTiktok(e.target.value)}
              placeholder="@tutienda"
              className="w-full rounded-2xl border border-primary/10 bg-background px-4 py-2.5 text-sm font-medium text-primary outline-none focus:border-primary/30 focus:ring-4 focus:ring-primary/5"
            />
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
