const COLOR_HEX_MAP: Record<string, string> = {
  negro: "#111113",
  black: "#111113",
  blanco: "#FAFAF9",
  white: "#FAFAF9",
  gris: "#8E8E93",
  gray: "#8E8E93",
  plata: "#C7C7CC",
  plomo: "#5C5C60",
  azul: "#3B6FD8",
  blue: "#3B6FD8",
  marino: "#1D2F53",
  navy: "#1D2F53",
  celeste: "#7BB5E8",
  cielo: "#7BB5E8",
  rojo: "#B93838",
  red: "#B93838",
  vino: "#6A2334",
  vinotinto: "#6A2334",
  burgundy: "#6A2334",
  burdeos: "#6A2334",
  terracota: "#DF764C",
  coral: "#E26D5C",
  rosa: "#E49AB0",
  rosado: "#E49AB0",
  pink: "#E49AB0",
  fucsia: "#C93B76",
  morado: "#7C5295",
  lila: "#B780BD",
  lavanda: "#B780BD",
  purple: "#7C5295",
  verde: "#3E7A5E",
  green: "#3E7A5E",
  oliva: "#6B7448",
  militar: "#515C3F",
  menta: "#8BC4AE",
  esmeralda: "#2E7D5B",
  amarillo: "#E0B341",
  yellow: "#E0B341",
  mostaza: "#C9963A",
  dorado: "#C9963A",
  naranja: "#D97A3A",
  orange: "#D97A3A",
  beige: "#DFD3C3",
  crema: "#EFE8DC",
  arena: "#D5C5AE",
  camel: "#B88B58",
  cafe: "#6E4C36",
  café: "#6E4C36",
  marron: "#6E4C36",
  marrón: "#6E4C36",
  brown: "#6E4C36",
  chocolate: "#4A3123",
  khakis: "#B5A682",
  caqui: "#B5A682",
  khaki: "#B5A682",
};

export function resolveColorHex(colorName: string): string | null {
  const normalized = colorName.trim().toLowerCase();
  if (!normalized) return null;
  if (COLOR_HEX_MAP[normalized]) return COLOR_HEX_MAP[normalized];

  for (const [key, hex] of Object.entries(COLOR_HEX_MAP)) {
    if (normalized.includes(key)) return hex;
  }

  return COLOR_HEX_MAP['khakis'];
}

export function formatAttributeLabel(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
}
