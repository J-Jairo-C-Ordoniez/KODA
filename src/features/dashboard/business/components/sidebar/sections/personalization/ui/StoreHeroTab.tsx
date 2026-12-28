"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  EyeIcon,
  EyeSlashIcon,
  ImageIcon,
  PlusIcon,
  SpinnerGapIcon,
  TextTIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import Button from "@/shared/components/Button";
import AccountSectionHeader from "@/features/dashboard/business/components/sidebar/ui/AccountSectionHeader";
import {
  createHeroSlideImageApi,
  createHeroSlideTextApi,
  deleteHeroSlideApi,
  fetchHeroSlidesApi,
  reorderHeroSlidesApi,
  updateHeroSlideApi,
  type HeroSlideData,
} from "@/features/dashboard/business/api/settings.api";

export default function StoreHeroTab() {
  const { data: session } = useSession();
  const tenantId = session?.user?.tenantId;
  const imageInputRef = useRef<HTMLInputElement>(null);

  const [slides, setSlides] = useState<HeroSlideData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  // Add text slide form
  const [newTitle, setNewTitle] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [newVariant, setNewVariant] = useState<"solid" | "gradient">("solid");
  const [newContentType, setNewContentType] = useState<"image" | "text">("image");
  const [isImageDragActive, setIsImageDragActive] = useState(false);

  useEffect(() => {
    if (!tenantId) return;
    let cancelled = false;
    setIsLoading(true);
    fetchHeroSlidesApi(tenantId)
      .then((data) => {
        if (!cancelled) setSlides(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setFeedback({
            type: "error",
            text: err instanceof Error ? err.message : "No se pudo cargar la portada.",
          });
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [tenantId]);

  const handleAddTextSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenantId || !newTitle.trim()) return;
    setIsBusy(true);
    setFeedback(null);
    try {
      const created = await createHeroSlideTextApi(tenantId, {
        kind: "text",
        title: newTitle.trim(),
        label: newLabel.trim() || undefined,
        variant: newVariant,
      });
      setSlides((prev) => [...prev, created]);
      setNewTitle("");
      setNewLabel("");
      setFeedback({ type: "success", text: "Slide de texto agregado." });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "No se pudo crear el slide.",
      });
    } finally {
      setIsBusy(false);
    }
  };

  const addImageSlide = async (file: File) => {
    if (!tenantId) return;
    setIsBusy(true);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.append("kind", "image");
      formData.append("image", file);
      if (newLabel.trim()) formData.append("label", newLabel.trim());
      const created = await createHeroSlideImageApi(tenantId, formData);
      setSlides((prev) => [...prev, created]);
      setNewLabel("");
      setFeedback({ type: "success", text: "Imagen agregada a la portada." });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "No se pudo subir la imagen.",
      });
    } finally {
      setIsBusy(false);
      if (imageInputRef.current) imageInputRef.current.value = "";
    }
  };

  const handleAddImageSlide = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await addImageSlide(file);
  };

  const handleImageDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsImageDragActive(false);
    const file = event.dataTransfer.files?.[0];
    if (file) await addImageSlide(file);
  };

  const handleToggleActive = async (slide: HeroSlideData) => {
    if (!tenantId) return;
    setIsBusy(true);
    setFeedback(null);
    try {
      const updated = await updateHeroSlideApi(tenantId, slide.slideId, {
        isActive: !slide.isActive,
      });
      setSlides((prev) => prev.map((s) => (s.slideId === slide.slideId ? updated : s)));
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "No se pudo actualizar el slide.",
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleDelete = async (slideId: string) => {
    if (!tenantId) return;
    setIsBusy(true);
    setFeedback(null);
    try {
      await deleteHeroSlideApi(tenantId, slideId);
      setSlides((prev) => prev.filter((s) => s.slideId !== slideId));
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "No se pudo eliminar el slide.",
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    if (!tenantId) return;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= slides.length) return;
    const reordered = [...slides];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    setSlides(reordered);
    setIsBusy(true);
    setFeedback(null);
    try {
      const persistedSlides = await reorderHeroSlidesApi(
        tenantId,
        reordered.map((s) => s.slideId)
      );
      setSlides(persistedSlides);
    } catch (err: unknown) {
      setSlides(slides);
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "No se pudo reordenar.",
      });
    } finally {
      setIsBusy(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-primary/60 gap-2 text-sm font-medium">
        <SpinnerGapIcon size={18} className="animate-spin" />
        Cargando portada de la tienda...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <AccountSectionHeader title="Portada." description="Lo primero que ven." />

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

      <section className="space-y-5" aria-labelledby="new-slide-title">
        <h4
          id="new-slide-title"
          className="text-xl font-semibold leading-[1.08] tracking-[-0.035em] text-editorial-blue sm:text-2xl"
        >
          Agrega contenido
        </h4>

        <div
          role="tablist"
          aria-label="Tipo de contenido"
          className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full bg-primary/7 p-1"
        >
          {[
            { id: "image", label: "Imagen" },
            { id: "text", label: "Texto" },
          ].map((option) => {
            const isSelected = newContentType === option.id;
            return (
              <button
                key={option.id}
                id={`new-slide-${option.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setNewContentType(option.id as "image" | "text")}
                className={`cursor-pointer rounded-full px-3 py-2 text-base font-normal leading-relaxed outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-accent sm:px-5 sm:text-lg ${
                  isSelected
                    ? "bg-primary text-background shadow-sm"
                    : "text-primary/65 hover:text-primary"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {newContentType === "image" ? (
          <div
            onDragEnter={(event) => {
              event.preventDefault();
              setIsImageDragActive(true);
            }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={(event) => {
              if (event.currentTarget === event.target) setIsImageDragActive(false);
            }}
            onDrop={handleImageDrop}
            className={`flex min-h-52 flex-col items-center justify-center rounded-3xl border border-dashed px-6 py-8 text-center transition-colors ${
              isImageDragActive
                ? "border-primary/50 bg-primary/[0.04]"
                : "border-primary/20 bg-background"
            }`}
          >
            <div className="mb-4 inline-flex size-14 items-center justify-center rounded-2xl border border-primary/10 bg-primary/[0.03] text-primary/60 shadow-sm">
              <ImageIcon size={25} weight="regular" aria-hidden="true" />
            </div>
            <p className="text-base font-semibold tracking-[-0.02em] text-primary">
              Arrastra una imagen aquí
            </p>
            <p className="mt-1 text-sm font-medium text-foreground/55">
              O selecciónala desde tu equipo.
            </p>
            <input
              ref={imageInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleAddImageSlide}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="md"
              shape="pill"
              disabled={isBusy}
              onClick={() => imageInputRef.current?.click()}
              className="mt-5"
            >
              <ImageIcon size={16} weight="bold" />
              Seleccionar imagen
            </Button>
            <label className="mt-5 w-full max-w-md text-left text-sm font-medium text-primary">
              Etiqueta opcional
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                maxLength={80}
                placeholder="Ej.: Nueva colección"
                className="mt-2 w-full rounded-2xl border border-primary/15 bg-background px-4 py-3 text-sm font-normal text-primary placeholder:text-foreground/40 outline-none transition-colors focus:border-[#4c83df] focus:ring-2 focus:ring-[#4c83df]/20"
              />
            </label>
          </div>
        ) : (
          <form onSubmit={handleAddTextSlide} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="hero-text-title" className="block text-base font-medium text-primary">
                Mensaje de portada
              </label>
              <input
                id="hero-text-title"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                maxLength={120}
                placeholder="Ej.: Nueva colección"
                className="w-full rounded-2xl border border-primary/15 bg-background px-4 py-4 text-base font-normal text-primary placeholder:text-foreground/40 outline-none transition-colors focus:border-[#4c83df] focus:ring-2 focus:ring-[#4c83df]/20"
              />
            </div>
            <fieldset className="space-y-2">
              <legend className="text-base font-medium text-primary">Fondo</legend>
              <div className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full bg-primary/7 p-1" role="radiogroup" aria-label="Fondo del texto">
                {(["solid", "gradient"] as const).map((variant) => (
                  <button
                    key={variant}
                    type="button"
                    role="radio"
                    aria-checked={newVariant === variant}
                    onClick={() => setNewVariant(variant)}
                    className={`cursor-pointer rounded-full px-3 py-2 text-base font-normal leading-relaxed outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-accent sm:px-5 sm:text-lg ${
                      newVariant === variant
                        ? "bg-primary text-background"
                        : "text-primary/65 hover:text-primary"
                    }`}
                  >
                    {variant === "solid" ? "Sólido" : "Degradado"}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="flex justify-end">
              <Button type="submit" variant="dark" size="md" shape="pill" disabled={isBusy || !newTitle.trim()}>
                <PlusIcon size={16} weight="bold" />
                Agregar texto
              </Button>
            </div>
          </form>
        )}
      </section>

      {/* Lista de slides */}
      {slides.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-primary/15 py-12 text-center text-sm font-medium text-foreground/50">
          Todavía no tienes slides en tu portada. Agrega un texto o sube una imagen arriba.
        </div>
      ) : (
        <ul className="space-y-2.5">
          {slides.map((slide, index) => (
            <li
              key={slide.slideId}
              className="flex items-center gap-3 rounded-2xl border border-primary/10 bg-background p-3"
            >
              <div className="relative h-14 w-20 shrink-0 rounded-xl border border-primary/10 bg-primary/[0.04] overflow-hidden flex items-center justify-center">
                {slide.kind === "image" && slide.imageUrl ? (
                  <Image
                    src={slide.imageUrl}
                    alt={slide.imageAlt || slide.label || "Slide"}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                ) : (
                  <TextTIcon size={22} className="text-primary/40" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-primary truncate">
                  {slide.kind === "text"
                    ? slide.title || "Slide de texto"
                    : slide.label || "Banner de imagen"}
                </p>
                <p className="text-xs font-medium text-foreground/50">
                  {slide.kind === "image"
                    ? "Imagen"
                    : `Texto · ${slide.variant === "gradient" ? "Degradado" : "Sólido"}`}
                  {!slide.isActive && " · Oculto"}
                </p>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  disabled={isBusy || index === 0}
                  onClick={() => handleMove(index, -1)}
                  title="Subir"
                  className="p-2 rounded-xl text-primary/60 hover:bg-primary/5 hover:text-primary disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUpIcon size={16} weight="bold" />
                </button>
                <button
                  type="button"
                  disabled={isBusy || index === slides.length - 1}
                  onClick={() => handleMove(index, 1)}
                  title="Bajar"
                  className="p-2 rounded-xl text-primary/60 hover:bg-primary/5 hover:text-primary disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDownIcon size={16} weight="bold" />
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleToggleActive(slide)}
                  title={slide.isActive ? "Ocultar" : "Mostrar"}
                  className="p-2 rounded-xl text-primary/60 hover:bg-primary/5 hover:text-primary cursor-pointer"
                >
                  {slide.isActive ? <EyeIcon size={16} weight="bold" /> : <EyeSlashIcon size={16} weight="bold" />}
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleDelete(slide.slideId)}
                  title="Eliminar"
                  className="p-2 rounded-xl text-red-500/80 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                >
                  <TrashIcon size={16} weight="bold" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
