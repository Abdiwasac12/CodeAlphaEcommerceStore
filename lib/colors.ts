// Shared color presets used by the admin color picker (and available to the
// storefront for swatches). Products store the color *name*; this map lets us
// render an approximate swatch for known names.
export const COLOR_PRESETS: { name: string; hex: string }[] = [
  { name: "Black", hex: "#111827" },
  { name: "White", hex: "#f8fafc" },
  { name: "Grey", hex: "#9ca3af" },
  { name: "Graphite", hex: "#374151" },
  { name: "Navy", hex: "#1e3a5f" },
  { name: "Blue", hex: "#2563eb" },
  { name: "Olive", hex: "#808000" },
  { name: "Green", hex: "#16a34a" },
  { name: "Red", hex: "#dc2626" },
  { name: "Orange", hex: "#ea580c" },
  { name: "Yellow", hex: "#eab308" },
  { name: "Plum", hex: "#8e4585" },
  { name: "Pink", hex: "#ec4899" },
  { name: "Beige", hex: "#e7d8c0" },
  { name: "Brown", hex: "#92400e" },
  { name: "Tan", hex: "#d2b48c" },
  { name: "Silver", hex: "#c0c5ce" },
  { name: "Gold", hex: "#d4af37" },
];

const HEX_BY_NAME = new Map(
  COLOR_PRESETS.map((c) => [c.name.toLowerCase(), c.hex])
);

/** Best-effort swatch color for a color name (falls back to a neutral grey). */
export function hexForColor(name: string): string {
  return HEX_BY_NAME.get(name.trim().toLowerCase()) ?? "#9ca3af";
}
