import type { BrandTheme } from "./types";

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const num = Number.parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((v) =>
        Math.max(0, Math.min(255, Math.round(v)))
          .toString(16)
          .padStart(2, "0")
      )
      .join("")
      .toUpperCase()
  );
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

function colorSaturation(r: number, g: number, b: number): number {
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  if (max === min) return 0;
  const l = (max + min) / 2;
  return (max - min) / (1 - Math.abs(2 * l - 1));
}

function darkenHex(hex: string, factor = 0.55): string {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(r * factor, g * factor, b * factor);
}

function tintHex(hex: string, mixWithWhite = 0.92): string {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(
    r + (255 - r) * mixWithWhite,
    g + (255 - g) * mixWithWhite,
    b + (255 - b) * mixWithWhite
  );
}

export function buildAccessibleTheme(
  primaryCandidate: string,
  accentCandidate: string
): BrandTheme {
  let primary = primaryCandidate;
  // Ensure primary has >= 4.5:1 contrast against white surfaces
  let guard = 0;
  while (contrastRatio(primary, "#FFFFFF") < 4.8 && guard < 8) {
    primary = darkenHex(primary, 0.78);
    guard++;
  }

  let accent = accentCandidate;
  if (contrastRatio(accent, "#FFFFFF") < 2.2) {
    accent = "#F26522";
  }

  const surface = tintHex(primary, 0.93);
  const text = contrastRatio(primary, "#FFFFFF") >= 7 ? primary : "#12162A";
  const ratio = contrastRatio(text, "#FFFFFF");

  return {
    primary,
    accent,
    surface,
    text,
    contrastRatio: ratio,
  };
}

export interface ExtractedLogoResult {
  palette: string[];
  theme: BrandTheme;
}

export async function extractThemeFromImageUrl(
  imageSrc: string
): Promise<ExtractedLogoResult> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const size = 64;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas context unavailable"));
        return;
      }
      ctx.drawImage(img, 0, 0, size, size);
      const { data } = ctx.getImageData(0, 0, size, size);

      const buckets = new Map<
        string,
        { r: number; g: number; b: number; count: number; sat: number; lum: number }
      >();

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const a = data[i + 3];
        if (a < 180) continue;

        // Quantize to 24-step buckets to group near-identical pixels
        const qr = Math.round(r / 24) * 24;
        const qg = Math.round(g / 24) * 24;
        const qb = Math.round(b / 24) * 24;
        const key = `${qr},${qg},${qb}`;

        const hex = rgbToHex(qr, qg, qb);
        const lum = relativeLuminance(hex);
        const sat = colorSaturation(r, g, b);

        // Skip near-pure white background pixels
        if (lum > 0.92 && sat < 0.12) continue;

        const prev = buckets.get(key);
        if (prev) {
          prev.count += 1;
        } else {
          buckets.set(key, { r: qr, g: qg, b: qb, count: 1, sat, lum });
        }
      }

      const sorted = Array.from(buckets.values()).sort((a, b) => b.count - a.count);
      const palette = sorted
        .slice(0, 5)
        .map((c) => rgbToHex(c.r, c.g, c.b));

      if (palette.length === 0) {
        const fallback = buildAccessibleTheme("#12162A", "#F26522");
        resolve({
          palette: ["#12162A", "#F26522", "#EEF0F6"],
          theme: fallback,
        });
        return;
      }

      // Pick darkest/strongest structural color for primary and highest-saturation color for accent
      const primaryPool = [...sorted].sort((a, b) => {
        const scoreA = a.count * (a.lum < 0.35 ? 1.5 : 0.7);
        const scoreB = b.count * (b.lum < 0.35 ? 1.5 : 0.7);
        return scoreB - scoreA;
      });

      const accentPool = [...sorted].sort((a, b) => {
        const scoreA = a.sat * 2.2 + Math.min(a.count / 200, 1);
        const scoreB = b.sat * 2.2 + Math.min(b.count / 200, 1);
        return scoreB - scoreA;
      });

      const primaryHex = rgbToHex(
        primaryPool[0].r,
        primaryPool[0].g,
        primaryPool[0].b
      );
      let accentHex = rgbToHex(
        accentPool[0].r,
        accentPool[0].g,
        accentPool[0].b
      );

      if (accentHex === primaryHex && sorted.length > 1) {
        const alt = sorted.find((c) => rgbToHex(c.r, c.g, c.b) !== primaryHex);
        if (alt) accentHex = rgbToHex(alt.r, alt.g, alt.b);
      }

      if (accentHex === primaryHex) {
        accentHex = "#F26522";
      }

      resolve({
        palette,
        theme: buildAccessibleTheme(primaryHex, accentHex),
      });
    };
    img.onerror = () => reject(new Error("Could not load image for extraction"));
    img.src = imageSrc;
  });
}
