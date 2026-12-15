export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export interface Hsl {
  h: number;
  s: number;
  l: number;
}

export function hexToRgb(hex: string): Rgb {
  let value = hex.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(value)) {
    value = value
      .split("")
      .map((c) => c + c)
      .join("");
  }
  if (!/^[0-9a-fA-F]{6}$/.test(value)) throw new Error("Enter a HEX color like #8b5cf6.");
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
  };
}

export function rgbToHex({ r, g, b }: Rgb): string {
  const clamp = (n: number) => Math.min(255, Math.max(0, Math.round(n)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, "0"))
      .join("")
  );
}

export function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
    }
    h *= 60;
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hslToRgb({ h, s, l }: Hsl): Rgb {
  const hn = ((h % 360) + 360) % 360;
  const sn = Math.min(100, Math.max(0, s)) / 100;
  const ln = Math.min(100, Math.max(0, l)) / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;
  let rp = 0;
  let gp = 0;
  let bp = 0;
  if (hn < 60) [rp, gp, bp] = [c, x, 0];
  else if (hn < 120) [rp, gp, bp] = [x, c, 0];
  else if (hn < 180) [rp, gp, bp] = [0, c, x];
  else if (hn < 240) [rp, gp, bp] = [0, x, c];
  else if (hn < 300) [rp, gp, bp] = [x, 0, c];
  else [rp, gp, bp] = [c, 0, x];
  return {
    r: Math.round((rp + m) * 255),
    g: Math.round((gp + m) * 255),
    b: Math.round((bp + m) * 255),
  };
}

function channelLuminance(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * channelLuminance(r) + 0.7152 * channelLuminance(g) + 0.0722 * channelLuminance(b);
}

export function contrastRatio(hexA: string, hexB: string): number {
  const a = relativeLuminance(hexA);
  const b = relativeLuminance(hexB);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

export type PaletteMode = "shades" | "analogous" | "complementary" | "triadic" | "monochromatic";

export const PALETTE_MODES: { id: PaletteMode; label: string }[] = [
  { id: "shades", label: "Shades" },
  { id: "analogous", label: "Analogous" },
  { id: "complementary", label: "Complementary" },
  { id: "triadic", label: "Triadic" },
  { id: "monochromatic", label: "Monochromatic" },
];

export function generatePalette(baseHex: string, mode: PaletteMode = "shades"): string[] {
  const base = hexToRgb(baseHex);
  const { h, s, l } = rgbToHsl(base);
  const fromHsl = (hh: number, ss: number, ll: number) =>
    rgbToHex(hslToRgb({ h: ((hh % 360) + 360) % 360, s: Math.min(100, Math.max(0, ss)), l: Math.min(100, Math.max(0, ll)) }));

  switch (mode) {
    case "shades": {
      // Clamping near black or white can make two shades equal, so each step
      // keeps a minimum gap from the one before it.
      const lightness = [mathClamp(l - 32), mathClamp(l - 16), l, mathClamp(l + 14), mathClamp(l + 28)];
      for (let i = 1; i < lightness.length; i++) {
        const previous = lightness[i - 1] ?? 0;
        const current = lightness[i] ?? 0;
        if (current <= previous + 4) lightness[i] = Math.min(100, previous + 5);
      }
      return lightness.map((ll) => fromHsl(h, s, ll));
    }
    case "analogous":
      return [-60, -30, 0, 30, 60].map((offset) => fromHsl(h + offset, s, l));
    case "complementary":
      return [
        fromHsl(h, s, mathClamp(l - 18)),
        fromHsl(h, s, l),
        fromHsl(h + 180, s, l),
        fromHsl(h + 180, s, mathClamp(l - 18)),
        fromHsl(h, s, mathClamp(l + 22)),
      ];
    case "triadic":
      return [h, h + 120, h + 240, h + 120, h + 240].map((hh, i) => fromHsl(hh, s, i > 2 ? mathClamp(l - 16) : l));
    case "monochromatic":
      return [
        fromHsl(h, mathClamp(s - 25), mathClamp(22)),
        fromHsl(h, mathClamp(s - 10), mathClamp(40)),
        fromHsl(h, s, mathClamp(l)),
        fromHsl(h, mathClamp(s + 5), mathClamp(72)),
        fromHsl(h, mathClamp(s - 15), mathClamp(90)),
      ];
  }
}

function mathClamp(value: number): number {
  return Math.min(100, Math.max(0, value));
}
