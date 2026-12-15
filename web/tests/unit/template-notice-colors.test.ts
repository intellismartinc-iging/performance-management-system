import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { color, contrast } from "../helpers/css-color";

const styles = (name: string) => readFileSync(join(__dirname, `../../src/styles/${name}`), "utf8");
const surfaces = styles("surfaces.css");
const INK = color("light", "--pms-ink-on-tint");

describe("the template save and publish notices", () => {
  it.each([
    ["template-published", "complete"],
    // A draft is gray in the designer document.
    ["template-draft", "neutral"],
  ])("tints %s with its %s tone, and rings it with the same ink", (type, tone) => {
    const rule = new RegExp(`\\[data-type="${type}"\\] \\{[^}]*\\}`).exec(surfaces)?.[0] ?? "";

    expect(rule).toContain(`background-color: var(--pms-review-${tone}-surface)`);
    expect(rule).toContain(`--pms-focus: var(--pms-review-${tone}-ink)`);
  });

  it.each(["complete", "neutral"])("reads on the %s tint: words at 4.5 to 1, ring and check at 3 to 1", (tone) => {
    const surface = color("light", `--pms-review-${tone}-surface`);

    expect(contrast(INK, surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(color("light", `--pms-review-${tone}-ink`), surface)).toBeGreaterThanOrEqual(3);
  });

  // In dark the page tokens are light: the two notices take dark ink for words, X, and hover.
  it("uses dark ink for the words and the close button in both themes", () => {
    const shared = /\[data-type\^="template-"\] \{[^}]*\}/.exec(surfaces)?.[0] ?? "";

    for (const token of ["--foreground", "--muted-foreground", "color"]) {
      expect(shared).toContain(`${token}: var(--pms-ink-on-tint)`);
    }
  });

  it("leaves every other toast as it is", () => {
    for (const [selector] of surfaces.matchAll(/\[data-slot="toast"\][^,{]*/g)) {
      expect(selector).toContain("template-");
    }
  });
});
