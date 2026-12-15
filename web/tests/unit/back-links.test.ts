import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/** Every file with a link back to the page before it. */
const FILES = [
  "features/review-cycles/components/cycle-wizard.tsx",
  "features/review-templates/components/behavioral-template-details-view.tsx",
  "features/review-templates/components/behavioral-template-editor.tsx",
  "features/review-templates/components/behavioral-template-preview.tsx",
  "features/review-templates/components/kpi-goal-template-editor.tsx",
];

describe("back links", () => {
  it.each(FILES)("shows no underline on hover: %s", (file) => {
    const source = readFileSync(resolve(__dirname, "../../src", file), "utf8");
    expect(source).not.toContain("hover:underline");
    // The look is in one place: the file draws the shared link.
    expect(source).toMatch(/<Back(Link|Button)/);
  });

  it("shows no underline on hover in the shared link", () => {
    expect(readFileSync(resolve(__dirname, "../../src/components/molecules/back-link.tsx"), "utf8")).not.toContain("hover:underline");
  });
});
