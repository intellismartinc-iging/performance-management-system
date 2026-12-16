import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { color, contrast } from "../helpers/css-color";

const surfaces = readFileSync(join(__dirname, "../../src/styles/surfaces.css"), "utf8");
describe("the scrollbar", () => {
  it("is a thin round thumb with no track, in a 10px lane", () => {
    expect(surfaces).toMatch(/::-webkit-scrollbar\s*\{\s*width: 0\.625rem;\s*height: 0\.625rem;/);
    expect(surfaces).toMatch(/::-webkit-scrollbar-thumb\s*\{[^}]*border: 0\.125rem solid transparent;[^}]*background: var\(--pms-control-border\) content-box;/);
    expect(surfaces).toMatch(/::-webkit-scrollbar-track,\s*::-webkit-scrollbar-corner\s*\{\s*background: transparent;/);
  });

  // Chrome drops the custom thumb of an element that also has a standard scrollbar property.
  it("keeps the standard properties for a browser without the custom thumb", () => {
    const [custom = "", standard = ""] = surfaces.split("@supports not selector(::-webkit-scrollbar)");

    expect(custom).not.toMatch(/scrollbar-(width|color):/);
    expect(standard).toMatch(/scrollbar-width: thin;/);
    expect(standard).toMatch(/scrollbar-color: var\(--pms-control-border\) transparent;/);
  });

  it("leaves the system scrollbar in high contrast, and stays under the utilities that hide one", () => {
    expect(surfaces).toMatch(/@layer base \{\s*@media \(forced-colors: none\) \{\s*::-webkit-scrollbar/);
  });

  it.each(["light", "dark"] as const)("keeps the %s thumb at 3 to 1 or better on the canvas and the panel", (theme) => {
    const thumb = color(theme, "--pms-control-border");

    expect(contrast(thumb, color(theme, "--pms-canvas"))).toBeGreaterThanOrEqual(3);
    expect(contrast(thumb, color(theme, "--pms-panel"))).toBeGreaterThanOrEqual(3);
  });
});
