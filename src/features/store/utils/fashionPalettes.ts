import { resolveColorHex } from './colorSwatch';

export interface FashionCardPalette {
  top: string;
  bottom: string;
  text: string;
}

export const FASHION_CARD_PALETTES: readonly FashionCardPalette[] = [
  { top: '#F5E4E7', bottom: '#E9C8CE', text: '#09090B' }, // Rosa empolvado / Blush
  { top: '#F3ECE2', bottom: '#E4D6C3', text: '#09090B' }, // Lino / Arena cálida
  { top: '#E3EBE5', bottom: '#C9DACA', text: '#09090B' }, // Salvia / Oliva suave
  { top: '#E3EAF4', bottom: '#C6D4E9', text: '#09090B' }, // Denim lavado / Pizarra
  { top: '#ECE5F3', bottom: '#D6C8E8', text: '#09090B' }, // Malva / Lavanda sutil
  { top: '#F5E7DD', bottom: '#E6CCB9', text: '#09090B' }, // Arcilla / Durazno editorial
];

export function getFashionCardPalette(index: number): FashionCardPalette {
  return FASHION_CARD_PALETTES[Math.abs(index) % FASHION_CARD_PALETTES.length];
}

function parseHexRgb(hex: string): [number, number, number] | null {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return null;
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  if ([r, g, b].some(Number.isNaN)) return null;
  return [r, g, b];
}

function mixWithWarmWhite(rgb: [number, number, number], weight: number): string {
  // Base #FAFAF9 -> (250, 250, 249)
  const r = Math.round(250 * (1 - weight) + rgb[0] * weight);
  const g = Math.round(250 * (1 - weight) + rgb[1] * weight);
  const b = Math.round(249 * (1 - weight) + rgb[2] * weight);
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

export function resolveGarmentCardPalette(
  colorName: string | null | undefined,
  fallbackIndex = 0
): FashionCardPalette {
  const normalized = colorName?.trim().toLowerCase() ?? '';
  if (!normalized) {
    return getFashionCardPalette(fallbackIndex);
  }

  if (normalized === 'blanco' || normalized === 'white') {
    return { top: '#F1EFEA', bottom: '#E2DFD7', text: '#09090B' };
  }

  if (normalized === 'negro' || normalized === 'black') {
    return { top: '#E5E5E3', bottom: '#CFCFCC', text: '#09090B' };
  }

  const hex = resolveColorHex(normalized);
  if (!hex) {
    return getFashionCardPalette(fallbackIndex);
  }

  const rgb = parseHexRgb(hex);
  if (!rgb) {
    return getFashionCardPalette(fallbackIndex);
  }

  // Perceived brightness (0..255) to give light colors (e.g. beige, crema, menta) enough tonal depth.
  const brightness = (rgb[0] * 299 + rgb[1] * 587 + rgb[2] * 114) / 1000;
  const isVeryLight = brightness > 195;
  const isVeryDark = brightness < 60;

  const topWeight = isVeryLight ? 0.48 : isVeryDark ? 0.16 : 0.22;
  const bottomWeight = isVeryLight ? 0.8 : isVeryDark ? 0.3 : 0.38;

  return {
    top: mixWithWarmWhite(rgb, topWeight),
    bottom: mixWithWarmWhite(rgb, bottomWeight),
    text: '#09090B',
  };
}
