"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import {
  CheckIcon,
  CaretDownIcon,
  CopyIcon,
  SpinnerGapIcon,
  UploadSimpleIcon,
} from "@phosphor-icons/react";
import Button from "@/shared/components/Button";
import AccountSectionHeader from "@/features/dashboard/business/components/sidebar/ui/AccountSectionHeader";
import Toaster from "@/shared/components/Toaster";
import useToast from "@/shared/hooks/useToast";

const fieldLabelClass = "block text-base font-medium leading-snug text-primary sm:text-lg";
const fieldInputClass =
  "w-full rounded-2xl border border-primary/15 bg-background px-4 py-4 text-base font-normal text-primary placeholder:text-foreground/40 outline-none transition-colors duration-200 focus:border-[#4c83df] focus:ring-2 focus:ring-[#4c83df]/20 sm:text-lg";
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
  const [isLogoDragActive, setIsLogoDragActive] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toasts, showToast, removeToast } = useToast();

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
        showToast(
          "error",
          "No pudimos cargar los datos.",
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

  const uploadLogo = async (file: File) => {
    if (!tenantId) return;
    const supportedTypes = ["image/png", "image/jpeg", "image/webp"];
    if (!supportedTypes.includes(file.type)) {
      showToast("warning", "Elige una imagen PNG, JPG o WebP.");
      return;
    }

    setIsUploadingLogo(true);
    try {
      const { url } = await uploadTenantLogoApi(tenantId, file);
      setLogoUrl(url);
      showToast("success", "Logo actualizado.");
    } catch (err: unknown) {
      showToast(
        "error",
        "No se pudo subir el logo.",
        err instanceof Error ? err.message : undefined
      );
    } finally {
      setIsUploadingLogo(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await uploadLogo(file);
  };

  const handleLogoDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsLogoDragActive(false);
    const file = event.dataTransfer.files?.[0];
    if (file) await uploadLogo(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenantId) return;
    setIsSaving(true);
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
      showToast("success", "Cambios guardados.", "La información de tu tienda está actualizada.");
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
      <div className="flex items-center justify-center py-20 text-primary/60 gap-2 text-sm font-medium">
        <SpinnerGapIcon size={18} className="animate-spin" />
        Cargando datos de tu tienda...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <Toaster toasts={toasts} removeToast={removeToast} />
      <AccountSectionHeader
        title="Identidad."
        description="Así te reconocen tus clientes."
      />

      <section className="space-y-5" aria-labelledby="business-logo-title">
        <h4
          id="business-logo-title"
          className="text-xl font-semibold leading-[1.08] tracking-[-0.035em] text-editorial-blue sm:text-2xl"
        >
          Logo del negocio
        </h4>

        <div
          onDragEnter={(event) => {
            event.preventDefault();
            setIsLogoDragActive(true);
          }}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={(event) => {
            if (event.currentTarget === event.target) setIsLogoDragActive(false);
          }}
          onDrop={handleLogoDrop}
          className={`relative flex min-h-64 overflow-hidden rounded-[2rem] border border-dashed p-6 transition-colors sm:min-h-72 sm:p-8 ${
            isLogoDragActive
              ? "border-primary/50 bg-primary/[0.04]"
              : "border-primary/20 bg-background"
          }`}
        >
          {logoUrl ? (
            <>
              <div className="absolute inset-0 bg-primary/[0.015]" aria-hidden="true" />
              <Image
                src={logoUrl}
                alt={businessName || "Logo de la tienda"}
                fill
                sizes="(max-width: 640px) 100vw, 640px"
                className="object-contain p-10 sm:p-12"
              />
              <div className="relative z-10 mt-auto">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleLogoChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  shape="pill"
                  disabled={isUploadingLogo}
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-background/90 backdrop-blur-sm"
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
            </>
          ) : (
            <div className="relative z-10 m-auto flex max-w-sm flex-col items-center text-center">
              <div className="mb-5 inline-flex size-16 items-center justify-center rounded-2xl border border-primary/10 bg-primary/[0.03] text-primary/60 shadow-sm">
                <UploadSimpleIcon size={28} weight="regular" aria-hidden="true" />
              </div>
              <p className="text-base font-semibold tracking-[-0.02em] text-primary">
                Arrastra tu logo aquí
              </p>
              <p className="mt-1 text-sm font-medium text-foreground/55">
                O selecciónalo desde tu equipo.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleLogoChange}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="md"
                shape="pill"
                disabled={isUploadingLogo}
                onClick={() => fileInputRef.current?.click()}
                className="mt-5"
              >
                {isUploadingLogo ? (
                  <>
                    <SpinnerGapIcon size={15} className="animate-spin" />
                    Subiendo...
                  </>
                ) : (
                  <>
                    <UploadSimpleIcon size={15} weight="bold" />
                    Seleccionar logo
                  </>
                )}
              </Button>
            </div>
          )}
        </div>

        <p className="text-sm font-medium leading-relaxed text-foreground/60">
          Puedes subir PNG, JPG o WebP. Lo ajustamos hasta 400 × 400 px.
        </p>
      </section>

      <fieldset className="space-y-5">
        <legend className="text-xl font-semibold leading-[1.08] tracking-[-0.035em] text-editorial-blue sm:text-2xl">
          Información del negocio
        </legend>
        <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-2">
          <div className="space-y-2">
          <label className={fieldLabelClass}>
            Nombre comercial
          </label>
          <input
            type="text"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            required
            maxLength={100}
            className={fieldInputClass}
          />
          </div>

          <div className="space-y-2">
          <label className={fieldLabelClass}>
            WhatsApp (10 dígitos)
          </label>
          <input
            type="tel"
            value={whatsApp}
            onChange={(e) => setWhatsApp(e.target.value.replace(/\D/g, "").slice(0, 10))}
            required
            maxLength={10}
            placeholder="3001234567"
            className={fieldInputClass}
          />
          </div>

          <div className="space-y-2 md:col-span-2">
          <label className={fieldLabelClass}>
            Descripción corta
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            placeholder="Cuéntales a tus clientes qué vende tu tienda..."
            className={`${fieldInputClass} min-h-32 resize-y`}
          />
          </div>

          <div className="space-y-2">
          <label className={fieldLabelClass}>
            Tipo de negocio
          </label>
          <div className="group relative">
            <select
            value={type}
            onChange={(e) => setType(e.target.value)}
              className={`${fieldInputClass} appearance-none pr-12`}
            >
              <option value="ropa">Ropa</option>
              <option value="calzado">Calzado</option>
              <option value="accesorios">Accesorios</option>
            </select>
            <CaretDownIcon
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-foreground/45 transition-colors duration-200 group-focus-within:text-primary"
              size={20}
              aria-hidden="true"
            />
          </div>
          </div>

          <div className="space-y-2">
          <label className={fieldLabelClass}>
            Enlace público (slug)
          </label>
          <div className="flex items-center gap-2.5">
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
              maxLength={50}
              className={`flex-1 ${fieldInputClass}`}
            />
            <button
              type="button"
              onClick={handleCopySlug}
              title="Copiar enlace de la tienda"
              className="inline-flex h-14 w-14 shrink-0 cursor-pointer items-center justify-center rounded-full border border-primary/15 bg-background text-primary/70 transition-colors hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {copied ? <CheckIcon size={18} weight="bold" className="text-emerald-600" /> : <CopyIcon size={18} />}
            </button>
          </div>
          </div>
        </div>
      </fieldset>

      {/* Redes sociales */}
      <section className="space-y-5 border-t border-primary/10 pt-8" aria-labelledby="social-networks-title">
        <h4 id="social-networks-title" className="text-xl font-semibold leading-[1.08] tracking-[-0.035em] text-editorial-blue sm:text-2xl">
          Redes sociales
        </h4>
        <div className="grid grid-cols-1 gap-x-5 gap-y-6 md:grid-cols-3">
          <div className="space-y-2">
            <label className={fieldLabelClass}>Instagram</label>
            <input
              type="text"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              placeholder="@tutienda"
              className={fieldInputClass}
            />
          </div>
          <div className="space-y-2">
            <label className={fieldLabelClass}>Facebook</label>
            <input
              type="text"
              value={facebook}
              onChange={(e) => setFacebook(e.target.value)}
              placeholder="facebook.com/tutienda"
              className={fieldInputClass}
            />
          </div>
          <div className="space-y-2">
            <label className={fieldLabelClass}>TikTok</label>
            <input
              type="text"
              value={tiktok}
              onChange={(e) => setTiktok(e.target.value)}
              placeholder="@tutienda"
              className={fieldInputClass}
            />
          </div>
        </div>
      </section>

      <div className="flex justify-end pt-2">
        <Button type="submit" variant="dark" size="lg" shape="pill" disabled={isSaving}>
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
