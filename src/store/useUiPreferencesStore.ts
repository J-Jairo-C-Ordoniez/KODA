import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type AccentPresetId = 'blue' | 'crimson' | 'violet' | 'green' | 'cobalt';
export type FontScaleId = 'compact' | 'normal' | 'large';
export type SidebarMode = 'auto' | 'compact' | 'expanded';

export const ACCENT_PRESETS: Array<{
  id: AccentPresetId;
  label: string;
  color: string;
  hover: string;
}> = [
  { id: 'blue', label: 'Azul', color: '#0071E3', hover: '#005BB5' },
  { id: 'crimson', label: 'Carmesí', color: '#E11D48', hover: '#BE123C' },
  { id: 'violet', label: 'Violeta', color: '#9333EA', hover: '#7E22CE' },
  { id: 'green', label: 'Verde', color: '#008A1E', hover: '#007018' },
  { id: 'cobalt', label: 'Cobalto', color: '#3B62B8', hover: '#2F509A' },
];

export const FONT_SCALES: Array<{
  id: FontScaleId;
  label: string;
  px: number;
  description: string;
}> = [
  { id: 'compact', label: 'Compacto', px: 15, description: 'Más información en pantalla' },
  { id: 'normal', label: 'Estándar', px: 16, description: 'Equilibrio recomendado' },
  { id: 'large', label: 'Amplio', px: 17, description: 'Lectura más cómoda' },
];

export function applyVisualPreferences(accent: AccentPresetId, fontScale: FontScaleId) {
  if (typeof document === 'undefined') return;
  const preset = ACCENT_PRESETS.find((p) => p.id === accent) ?? ACCENT_PRESETS[0];
  const scale = FONT_SCALES.find((s) => s.id === fontScale) ?? FONT_SCALES[1];

  const root = document.documentElement;
  root.style.setProperty('--color-accent', preset.color);
  root.style.setProperty('--color-accent-hover', preset.hover);
  root.style.fontSize = `${scale.px}px`;
}

interface UiPreferencesState {
  accent: AccentPresetId;
  fontScale: FontScaleId;
  sidebarMode: SidebarMode;
  setAccent: (accent: AccentPresetId) => void;
  setFontScale: (fontScale: FontScaleId) => void;
  setSidebarMode: (sidebarMode: SidebarMode) => void;
  resetDefaults: () => void;
}

export const useUiPreferencesStore = create<UiPreferencesState>()(
  persist(
    (set, get) => ({
      accent: 'blue',
      fontScale: 'normal',
      sidebarMode: 'auto',

      setAccent: (accent) => {
        applyVisualPreferences(accent, get().fontScale);
        set({ accent });
      },

      setFontScale: (fontScale) => {
        applyVisualPreferences(get().accent, fontScale);
        set({ fontScale });
      },

      setSidebarMode: (sidebarMode) => {
        set({ sidebarMode });
      },

      resetDefaults: () => {
        applyVisualPreferences('blue', 'normal');
        set({ accent: 'blue', fontScale: 'normal', sidebarMode: 'auto' });
      },
    }),
    {
      name: 'koda_ui_preferences',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
