import { readFileSync } from "node:fs";
import { join } from "node:path";

// The color tokens as the browser computes them, for the tests of color and contrast.

const sheets = ["styles/colors.css", "styles/surfaces.css", "app/globals.css"]
  .map((path) => readFileSync(join(__dirname, "../../src", path), "utf8"))
  .join("\n");

export type Theme = "light" | "dark";

/** Every declaration of the top level blocks of one selector. */
function declarations(selector: string): string {
  return Array.from(sheets.matchAll(new RegExp(`^${selector} \\{([\\s\\S]*?)^\\}`, "gm")), (match) => match[1]).join("\n");
}

export const BLOCKS = { light: declarations(":root"), dark: declarations("\\.dark") };

export const channels = (hex: string) => [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16));
export const toHex = (values: number[]) => "#" + values.map((value) => Math.round(value).toString(16).padStart(2, "0")).join("");

/** The value of a token as it is written. The dark theme falls back to the light one, as the cascade does. */
export function declared(theme: Theme, name: string): string {
  const last = (block: string) =>
    Array.from(block.matchAll(new RegExp(`(?:^|\\s)${name}:\\s*([^;]+);`, "g"))).at(-1)?.[1]?.trim();
  const value = (theme === "dark" ? last(BLOCKS.dark) : undefined) ?? last(BLOCKS.light);
  if (!value) throw new Error(`${name} is missing`);
  return value;
}

/** A token or a value as a hex color: follows var(), and mixes a color-mix() with black or white. */
export function color(theme: Theme, value: string): string {
  if (value.startsWith("--")) return color(theme, declared(theme, value));
  const reference = /^var\((--[a-z0-9-]+)\)$/.exec(value)?.[1];
  if (reference) return color(theme, reference);
  const mix = /^color-mix\(\s*in srgb,\s*(.+?)\s+(\d+)%,\s*(black|white)\s*\)$/.exec(value);
  if (mix) {
    const [, from = "", share = "", other = ""] = mix;
    const end = other === "white" ? 255 : 0;
    return toHex(channels(color(theme, from)).map((channel) => (channel * Number(share) + end * (100 - Number(share))) / 100));
  }
  return value.toLowerCase();
}

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = channels(hex).map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The WCAG contrast ratio of two hex colors. */
export function contrast(first: string, second: string): number {
  const [high = 0, low = 0] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (high + 0.05) / (low + 0.05);
}
