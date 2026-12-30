"use client";

import {
  ArrowCounterClockwiseIcon,
  CheckIcon,
  PaletteIcon,
  SidebarIcon,
  TextAaIcon,
} from "@phosphor-icons/react";
import Button from "@/shared/components/Button";
import AccountSectionHeader from "@/features/dashboard/business/components/sidebar/ui/AccountSectionHeader";
import {
  ACCENT_PRESETS,
  FONT_SCALES,
  useUiPreferencesStore,
  type SidebarMode,
} from "@/store/useUiPreferencesStore";
import { cn } from "@/shared/utils/cn";

const SIDEBAR_MODES: Array<{ id: SidebarMode; label: string; description: string }> = [
  { id: "auto", label: "Automático", description: "Iconos en tablet, completo en escritorio." },
  { id: "compact", label: "Solo iconos", description: "Más espacio para el contenido siempre." },
  { id: "expanded", label: "Expandido", description: "Muestra siempre iconos y nombres." },
];

const SCALE_PREVIEW_CLASS: Record<string, string> = {
  sm: "text-base",
  md: "text-lg",
  lg: "text-2xl",
};

export default function AppearanceTab() {
  const {
    accent,
    fontScale,
    sidebarMode,
    setAccent,
    setFontScale,
    setSidebarMode,
    resetDefaults,
  } = useUiPreferencesStore();

  return (
    <div className="space-y-6 pb-4">
      <AccountSectionHeader
        title="Apariencia."
        description="Hazla sentir como tu marca."
      />

      <section
        aria-labelledby="appearance-accent-title"
        className="space-y-5 border-t border-primary/10 pt-7"
      >
        <header className="flex items-start gap-3">
          <PaletteIcon
            size={24}
            weight="regular"
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-primary"
          />
          <div className="min-w-0">
            <h4
              id="appearance-accent-title"
              className="text-base font-semibold leading-snug tracking-[-0.02em] text-primary sm:text-lg"
            >
              Color de acento
            </h4>
            <p className="mt-0.5 text-xs font-medium text-foreground/55 sm:text-sm">
              Se aplica en focos, detalles y elementos destacados del sistema.
            </p>
          </div>
        </header>

        <div
          role="group"
          aria-labelledby="appearance-accent-title"
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5"
        >
          {ACCENT_PRESETS.map((preset) => {
            const active = accent === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => setAccent(preset.id)}
                className={cn(
                  "flex cursor-pointer items-center gap-2.5 rounded-2xl border px-3.5 py-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                  active
                    ? "border-primary bg-background shadow-[0_10px_28px_rgba(9,9,11,0.06)]"
                    : "border-primary/10 bg-background/60 hover:border-primary/25 hover:bg-background"
                )}
              >
                <span
                  className="flex size-7 shrink-0 items-center justify-center rounded-full text-white"
                  style={{ backgroundColor: preset.color }}
                  aria-hidden="true"
                >
                  {active && <CheckIcon size={14} weight="bold" />}
                </span>
                <span className="truncate text-sm font-medium text-primary">
                  {preset.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section
        aria-labelledby="appearance-font-title"
        className="space-y-5 border-t border-primary/10 pt-8"
      >
        <header className="flex items-start gap-3">
          <TextAaIcon
            size={24}
            weight="regular"
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-primary"
          />
          <div className="min-w-0">
            <h4
              id="appearance-font-title"
              className="text-base font-semibold leading-snug tracking-[-0.02em] text-primary sm:text-lg"
            >
              Tamaño de texto
            </h4>
            <p className="mt-0.5 text-xs font-medium text-foreground/55 sm:text-sm">
              Escala general de lectura para tablas, tarjetas y menús.
            </p>
          </div>
        </header>

        <div
          role="group"
          aria-labelledby="appearance-font-title"
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {FONT_SCALES.map((scale) => {
            const active = fontScale === scale.id;
            return (
              <button
                key={scale.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFontScale(scale.id)}
                className={cn(
                  "flex cursor-pointer flex-col justify-between gap-3 rounded-2xl border p-5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                  active
                    ? "border-primary bg-background shadow-[0_10px_28px_rgba(9,9,11,0.06)]"
                    : "border-primary/10 bg-background/60 hover:border-primary/25 hover:bg-background"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={cn(
                      "font-semibold leading-none tracking-tight text-primary",
                      SCALE_PREVIEW_CLASS[scale.id] ?? "text-lg"
                    )}
                    aria-hidden="true"
                  >
                    Aa
                  </span>
                  {active && (
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-background">
                      <CheckIcon size={12} weight="bold" aria-hidden="true" />
                    </span>
                  )}
                </div>

                <div>
                  <p className="text-sm font-semibold text-primary sm:text-base">
                    {scale.label}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-foreground/55 sm:text-sm">
                    {scale.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section
        aria-labelledby="appearance-sidebar-title"
        className="space-y-5 border-t border-primary/10 pt-8"
      >
        <header className="flex items-start gap-3">
          <SidebarIcon
            size={24}
            weight="regular"
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-primary"
          />
          <div className="min-w-0">
            <h4
              id="appearance-sidebar-title"
              className="text-base font-semibold leading-snug tracking-[-0.02em] text-primary sm:text-lg"
            >
              Menú principal
            </h4>
            <p className="mt-0.5 text-xs font-medium text-foreground/55 sm:text-sm">
              Elige cómo prefieres ver la barra lateral izquierda en escritorio.
            </p>
          </div>
        </header>

        <div
          role="group"
          aria-labelledby="appearance-sidebar-title"
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {SIDEBAR_MODES.map((mode) => {
            const active = sidebarMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSidebarMode(mode.id)}
                className={cn(
                  "flex cursor-pointer flex-col justify-between gap-3 rounded-2xl border p-5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                  active
                    ? "border-primary bg-background shadow-[0_10px_28px_rgba(9,9,11,0.06)]"
                    : "border-primary/10 bg-background/60 hover:border-primary/25 hover:bg-background"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-primary sm:text-base">
                    {mode.label}
                  </p>
                  {active && (
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-background">
                      <CheckIcon size={12} weight="bold" aria-hidden="true" />
                    </span>
                  )}
                </div>

                <p className="text-xs leading-relaxed text-foreground/55 sm:text-sm">
                  {mode.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <div className="flex justify-end border-t border-primary/10 pt-6">
        <Button
          type="button"
          variant="outline"
          size="md"
          shape="pill"
          onClick={resetDefaults}
          className="gap-2"
        >
          <ArrowCounterClockwiseIcon size={16} weight="regular" aria-hidden="true" />
          Restablecer valores
        </Button>
      </div>
    </div>
  );
}
