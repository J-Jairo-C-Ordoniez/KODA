"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import {
  CaretDownIcon,
  CheckIcon,
  CopyIcon,
  ImageIcon,
  LinkSimpleIcon,
  ShareNetworkIcon,
  SpinnerGapIcon,
  StorefrontIcon,
  UploadSimpleIcon,
} from "@phosphor-icons/react";
import Button from "@/shared/components/Button";
import AccountSectionHeader from "@/features/dashboard/business/components/sidebar/ui/AccountSectionHeader";
import Toaster from "@/shared/components/Toaster";
import useToast from "@/shared/hooks/useToast";
import {
  formatColombianPhoneInput,
  normalizeCustomerPhone,
} from "@/features/dashboard/business/schemas/customers.schemas";
import {
  fetchTenantSettingsApi,
  updateTenantSettingsApi,
  uploadTenantLogoApi,
} from "@/features/dashboard/business/api/settings.api";

const fieldLabelClass = "block text-sm font-medium leading-snug text-primary/80 sm:text-base";
const fieldInputClass =
  "w-full rounded-2xl border border-primary/15 bg-background px-4 py-3.5 text-base font-normal text-primary placeholder:text-foreground/40 outline-none transition-colors duration-200 focus:border-[#4c83df] focus:ring-2 focus:ring-[#4c83df]/20";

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
          setWhatsApp(
            data.tenant.whatsApp ? formatColombianPhoneInput(data.tenant.whatsApp.trim()) : ""
          );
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
      showToast("error", "No pudimos copiar el enlace.");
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
        whatsApp: normalizeCustomerPhone(whatsApp.trim()),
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
      <div className="flex items-center justify-center gap-2 py-20 text-sm font-medium text-foreground/60">
        <SpinnerGapIcon size={18} className="animate-spin text-primary" aria-hidden="true" />
        <span>Cargando datos de tu tienda...</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-4">
      <Toaster toasts={toasts} removeToast={removeToast} />
      <AccountSectionHeader
        title="Identidad."
        description="Así te reconocen tus clientes."
      />

      <section
        aria-labelledby="business-logo-title"
        className="space-y-5 border-t border-primary/10 pt-7"
      >
        <header className="flex items-start gap-3">
          <ImageIcon
            size={24}
            weight="regular"
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-primary"
          />
          <div className="min-w-0">
            <h4
              id="business-logo-title"
              className="text-base font-semibold leading-snug tracking-[-0.02em] text-primary sm:text-lg"
            >
              Logo del negocio
            </h4>
            <p className="mt-0.5 text-xs font-medium text-foreground/55 sm:text-sm">
              PNG, JPG o WebP. Lo ajustamos automáticamente hasta 400 × 400 px.
            </p>
          </div>
        </header>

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
          className={`flex flex-col items-start gap-5 rounded-2xl border border-dashed p-5 transition-colors sm:flex-row sm:items-center ${
            isLogoDragActive
              ? "border-[#4c83df] bg-[#4c83df]/[0.04]"
              : "border-primary/15 bg-background/60"
          }`}
        >
          <div className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#f5f5f7] sm:size-28">
            {logoUrl ? (
              <Image
                src={logoUrl}
                alt={businessName || "Logo de la tienda"}
                fill
                sizes="112px"
                className="object-contain p-2.5"
              />
            ) : (
              <UploadSimpleIcon
                size={28}
                weight="regular"
                aria-hidden="true"
                className="text-primary/35"
              />
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <p className="text-sm font-semibold text-primary sm:text-base">
                {logoUrl ? "Tu logo actual" : "Sube el logo de tu tienda"}
              </p>
              <p className="mt-0.5 text-xs text-foreground/55 sm:text-sm">
                Arrastra una imagen aquí o selecciónala desde tu equipo.
              </p>
            </div>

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
              className="gap-2"
            >
              {isUploadingLogo ? (
                <>
                  <SpinnerGapIcon size={15} className="animate-spin" aria-hidden="true" />
                  Subiendo...
                </>
              ) : (
                <>
                  <UploadSimpleIcon size={15} weight="regular" aria-hidden="true" />
                  {logoUrl ? "Cambiar logo" : "Seleccionar logo"}
                </>
              )}
            </Button>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="business-info-title"
        className="space-y-5 border-t border-primary/10 pt-8"
      >
        <header className="flex items-start gap-3">
          <StorefrontIcon
            size={24}
            weight="regular"
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-primary"
          />
          <div className="min-w-0">
            <h4
              id="business-info-title"
              className="text-base font-semibold leading-snug tracking-[-0.02em] text-primary sm:text-lg"
            >
              Información del negocio
            </h4>
            <p className="mt-0.5 text-xs font-medium text-foreground/55 sm:text-sm">
              Datos principales visibles en tu tienda pública y comprobantes.
            </p>
          </div>
        </header>

        <fieldset className="grid grid-cols-1 gap-5 md:grid-cols-2" disabled={isSaving}>
          <legend className="sr-only">Información del negocio</legend>

          <div className="space-y-1.5">
            <label htmlFor="identity-business-name" className={fieldLabelClass}>
              Nombre comercial
            </label>
            <input
              id="identity-business-name"
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              required
              maxLength={100}
              placeholder="Ej: Moda Stilos"
              className={fieldInputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="identity-whatsapp" className={fieldLabelClass}>
              WhatsApp
            </label>
            <input
              id="identity-whatsapp"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={whatsApp}
              onChange={(e) => setWhatsApp(formatColombianPhoneInput(e.target.value))}
              required
              placeholder="300 123 4567"
              className={`${fieldInputClass} tabular-nums`}
            />
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <label htmlFor="identity-description" className={fieldLabelClass}>
              Descripción corta
            </label>
            <textarea
              id="identity-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Cuéntales a tus clientes qué vende tu tienda..."
              className={`${fieldInputClass} min-h-28 resize-y`}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="identity-type" className={fieldLabelClass}>
              Tipo de negocio
            </label>
            <div className="group relative">
              <select
                id="identity-type"
                value={type}
                onChange={(e) => setType(e.target.value)}
                className={`${fieldInputClass} cursor-pointer appearance-none pr-12`}
              >
                <option value="ropa">Ropa</option>
                <option value="calzado">Calzado</option>
                <option value="accesorios">Accesorios</option>
              </select>
              <CaretDownIcon
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-foreground/45 transition-colors duration-200 group-focus-within:text-primary"
                size={18}
                aria-hidden="true"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="identity-slug" className={fieldLabelClass}>
              Enlace público
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex min-w-0 flex-1 items-center rounded-2xl border border-primary/15 bg-background transition-colors duration-200 focus-within:border-[#4c83df] focus-within:ring-2 focus-within:ring-[#4c83df]/20">
                <LinkSimpleIcon
                  size={18}
                  weight="regular"
                  aria-hidden="true"
                  className="ml-3.5 shrink-0 text-foreground/40"
                />
                <input
                  id="identity-slug"
                  type="text"
                  value={slug}
                  onChange={(e) =>
                    setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))
                  }
                  maxLength={50}
                  placeholder="tu-tienda"
                  className="w-full min-w-0 bg-transparent px-3 py-3.5 text-base font-normal text-primary placeholder:text-foreground/40 outline-none"
                />
              </div>

              <button
                type="button"
                onClick={handleCopySlug}
                aria-label="Copiar enlace público de la tienda"
                title={copied ? "Enlace copiado" : "Copiar enlace de la tienda"}
                className="inline-flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary/7 text-primary/75 transition-colors hover:bg-primary/12 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {copied ? (
                  <CheckIcon size={18} weight="bold" aria-hidden="true" className="text-emerald-600" />
                ) : (
                  <CopyIcon size={18} weight="regular" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </fieldset>
      </section>

      <section
        aria-labelledby="social-networks-title"
        className="space-y-5 border-t border-primary/10 pt-8"
      >
        <header className="flex items-start gap-3">
          <ShareNetworkIcon
            size={24}
            weight="regular"
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-primary"
          />
          <div className="min-w-0">
            <h4
              id="social-networks-title"
              className="text-base font-semibold leading-snug tracking-[-0.02em] text-primary sm:text-lg"
            >
              Redes sociales
            </h4>
            <p className="mt-0.5 text-xs font-medium text-foreground/55 sm:text-sm">
              Opcional. Se mostrarán en el pie de página de tu tienda.
            </p>
          </div>
        </header>

        <fieldset className="grid grid-cols-1 gap-5 md:grid-cols-3" disabled={isSaving}>
          <legend className="sr-only">Redes sociales</legend>

          <div className="space-y-1.5">
            <label htmlFor="identity-instagram" className={fieldLabelClass}>
              Instagram
            </label>
            <input
              id="identity-instagram"
              type="text"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              placeholder="@tutienda"
              className={fieldInputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="identity-facebook" className={fieldLabelClass}>
              Facebook
            </label>
            <input
              id="identity-facebook"
              type="text"
              value={facebook}
              onChange={(e) => setFacebook(e.target.value)}
              placeholder="facebook.com/tutienda"
              className={fieldInputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="identity-tiktok" className={fieldLabelClass}>
              TikTok
            </label>
            <input
              id="identity-tiktok"
              type="text"
              value={tiktok}
              onChange={(e) => setTiktok(e.target.value)}
              placeholder="@tutienda"
              className={fieldInputClass}
            />
          </div>
        </fieldset>
      </section>

      <div className="flex justify-end pt-1">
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
