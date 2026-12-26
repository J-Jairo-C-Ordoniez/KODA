import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type AccentPresetId = 'amber' | 'emerald' | 'slate' | 'terracotta' | 'graphite';
export type FontScaleId = 'compact' | 'normal' | 'large';
export type SidebarMode = 'auto' | 'compact' | 'expanded';

export const ACCENT_PRESETS: Array<{
  id: AccentPresetId;
  label: string;
  color: string;
  hover: string;
}> = [
  { id: 'amber', label: 'Ámbar', color: '#C9963A', hover: '#B8862F' },
  { id: 'emerald', label: 'Esmeralda', color: '#4A7C6F', hover: '#3D685D' },
  { id: 'slate', label: 'Azul pizarra', color: '#3B5B7C', hover: '#304A65' },
  { id: 'terracotta', label: 'Terracota', color: '#8B3A3A', hover: '#742F2F' },
  { id: 'graphite', label: 'Grafito', color: '#27272A', hover: '#18181B' },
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
      accent: 'amber',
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
        applyVisualPreferences('amber', 'normal');
        set({ accent: 'amber', fontScale: 'normal', sidebarMode: 'auto' });
      },
    }),
    {
      name: 'koda_ui_preferences',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
