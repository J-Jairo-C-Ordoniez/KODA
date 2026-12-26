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

  const handleAddImageSlide = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !tenantId) return;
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
      await reorderHeroSlidesApi(
        tenantId,
        reordered.map((s) => s.slideId)
      );
    } catch (err: unknown) {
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
      <header className="space-y-1">
        <h3 className="text-2xl font-bold tracking-tight text-primary">Portada de la tienda</h3>
        <p className="text-sm font-medium text-foreground/55">
          Organiza los banners de imagen o texto que ven tus clientes al entrar.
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

      {/* Nuevo slide */}
      <form
        onSubmit={handleAddTextSlide}
        className="rounded-3xl border border-primary/10 bg-primary/[0.02] p-5 space-y-4"
      >
        <p className="text-sm font-bold text-primary">Agregar slide</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            maxLength={120}
            placeholder="Título para slide de texto (ej: Nueva colección)"
            className="w-full rounded-2xl border border-primary/10 bg-background px-4 py-2.5 text-sm font-medium text-primary outline-none focus:border-primary/30"
          />
          <input
            type="text"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            maxLength={80}
            placeholder="Etiqueta opcional (ej: Temporada 2026)"
            className="w-full rounded-2xl border border-primary/10 bg-background px-4 py-2.5 text-sm font-medium text-primary outline-none focus:border-primary/30"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full border border-primary/10 bg-background p-1">
            {(["solid", "gradient"] as const).map((variant) => (
              <button
                key={variant}
                type="button"
                onClick={() => setNewVariant(variant)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  newVariant === variant
                    ? "bg-primary text-background"
                    : "text-primary/60 hover:text-primary"
                }`}
              >
                {variant === "solid" ? "Fondo sólido" : "Degradado"}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={imageInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleAddImageSlide}
              className="hidden"
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isBusy}
              onClick={() => imageInputRef.current?.click()}
            >
              <ImageIcon size={15} weight="bold" />
              Subir imagen
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={isBusy || !newTitle.trim()}>
              <PlusIcon size={15} weight="bold" />
              Agregar texto
            </Button>
          </div>
        </div>
      </form>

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
