import { describe, expect, it } from "vitest";

import { BLOCKS, color, contrast, declared } from "../helpers/css-color";

/** The brand gradient of the active parent item. The stops do not change. */
const BRAND_GRADIENT = "linear-gradient(90deg, #559cda 0%, #7badff 54.33%, #ffb58d 77.4%, #ed8028 100%)";

/** A declaration as written, on one line. */
const oneLine = (value: string) => value.replace(/\s+/g, " ").replace("( ", "(").replace(" )", ")").trim();

describe("the sidebar colors", () => {
  it("keeps the brand gradient with its stops", () => {
    expect(oneLine(declared("light", "--pms-nav-active-gradient"))).toBe(BRAND_GRADIENT);
  });

  // Figma and the user set white here (2026-12-01). It measures under 4.5 to 1: web/DESIGN.md records it.
  it("writes white on the gradient in both themes", () => {
    expect(declared("light", "--pms-nav-active-text")).toBe("var(--base-on-primary)");
    expect(BLOCKS.dark).not.toContain("--pms-nav-active-text");
  });

  it.each(["light", "dark"] as const)("keeps the %s menu text at 4.5 to 1 or better on each of its surfaces", (theme) => {
    const panel = color(theme, "--pms-panel");
    const text = color(theme, "--pms-nav-text");

    expect(contrast(text, panel)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(color(theme, "--pms-nav-text-muted"), panel)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(text, color(theme, "--pms-nav-item-hover"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(text, color(theme, "--pms-nav-item-pressed"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(color(theme, "--pms-nav-current-text"), color(theme, "--pms-nav-current"))).toBeGreaterThanOrEqual(4.5);
  });
});
