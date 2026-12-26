"use client";

import { ArrowCounterClockwiseIcon, CheckIcon } from "@phosphor-icons/react";
import Button from "@/shared/components/Button";
import {
  ACCENT_PRESETS,
  FONT_SCALES,
  useUiPreferencesStore,
  type SidebarMode,
} from "@/store/useUiPreferencesStore";

const SIDEBAR_MODES: Array<{ id: SidebarMode; label: string; description: string }> = [
  { id: "auto", label: "Automático", description: "Iconos en tablet, completo en pantallas grandes" },
  { id: "compact", label: "Solo iconos", description: "Más espacio para el contenido en todo momento" },
  { id: "expanded", label: "Expandido", description: "Muestra siempre iconos y nombres" },
];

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
    <div className="space-y-8">
      <header className="space-y-1">
        <h3 className="text-2xl font-bold tracking-tight text-primary">Preferencias visuales</h3>
        <p className="text-sm font-medium text-foreground/55">
          Ajusta el aspecto y la comodidad del panel en este dispositivo.
        </p>
      </header>

      {/* Color de acento */}
      <section className="space-y-3">
        <div>
          <h4 className="text-sm font-bold text-primary">Color de acento</h4>
          <p className="text-xs font-medium text-foreground/50">
            Se aplica en focos, detalles y elementos destacados del sistema.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {ACCENT_PRESETS.map((preset) => {
            const active = accent === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setAccent(preset.id)}
                className={`flex items-center gap-2.5 rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                  active
                    ? "border-primary bg-primary/[0.04] shadow-sm"
                    : "border-primary/10 bg-background hover:bg-primary/[0.02]"
                }`}
              >
                <span
                  className="h-6 w-6 shrink-0 rounded-full flex items-center justify-center text-white"
                  style={{ backgroundColor: preset.color }}
                >
                  {active && <CheckIcon size={13} weight="bold" />}
                </span>
                <span className="text-xs font-semibold text-primary truncate">{preset.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Tamaño de texto */}
      <section className="space-y-3 pt-4 border-t border-primary/10">
        <div>
          <h4 className="text-sm font-bold text-primary">Tamaño de texto</h4>
          <p className="text-xs font-medium text-foreground/50">
            Escala general de lectura para tablas, tarjetas y menús.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {FONT_SCALES.map((scale) => {
            const active = fontScale === scale.id;
            return (
              <button
                key={scale.id}
                type="button"
                onClick={() => setFontScale(scale.id)}
                className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                  active
                    ? "border-primary bg-primary/[0.04] shadow-sm"
                    : "border-primary/10 bg-background hover:bg-primary/[0.02]"
                }`}
              >
                <p className="text-sm font-bold text-primary">{scale.label}</p>
                <p className="mt-0.5 text-xs font-medium text-foreground/50">{scale.description}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Menú principal */}
      <section className="space-y-3 pt-4 border-t border-primary/10">
        <div>
          <h4 className="text-sm font-bold text-primary">Menú principal (escritorio)</h4>
          <p className="text-xs font-medium text-foreground/50">
            Elige cómo prefieres visualizar el menú lateral izquierdo.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {SIDEBAR_MODES.map((mode) => {
            const active = sidebarMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setSidebarMode(mode.id)}
                className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                  active
                    ? "border-primary bg-primary/[0.04] shadow-sm"
                    : "border-primary/10 bg-background hover:bg-primary/[0.02]"
                }`}
              >
                <p className="text-sm font-bold text-primary">{mode.label}</p>
                <p className="mt-0.5 text-xs font-medium text-foreground/50">{mode.description}</p>
              </button>
            );
          })}
        </div>
      </section>

      <div className="flex justify-end pt-4 border-t border-primary/10">
        <Button type="button" variant="secondary" size="sm" onClick={resetDefaults}>
          <ArrowCounterClockwiseIcon size={15} weight="bold" />
          Restablecer valores
        </Button>
      </div>
    </div>
  );
}
