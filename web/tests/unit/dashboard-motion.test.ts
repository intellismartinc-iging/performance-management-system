import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { DATA_MOTION_MS } from "@/constants/motion";

const css = readFileSync(join(process.cwd(), "src/styles/motion.css"), "utf8");

/** The body of one `@utility`, with its nested blocks. */
function utility(name: string): string {
  const start = css.indexOf(`@utility ${name} {`);
  expect(start, name).toBeGreaterThan(-1);
  let depth = 0;
  for (let index = css.indexOf("{", start); index < css.length; index += 1) {
    if (css[index] === "{") depth += 1;
    if (css[index] === "}" && --depth === 0) return css.slice(start, index + 1);
  }
  throw new Error(`${name} is not closed`);
}

describe("dashboard data motion", () => {
  it("holds one duration, and the charts use the same", () => {
    expect(css).toContain(`--pms-motion-data: ${DATA_MOTION_MS}ms;`);
    // The share under a tooltip is softened, still readable.
    expect(css).toContain("--blur-pms-soft: 2px;");
  });

  it("registers the count as an integer, so a browser can step it", () => {
    expect(css).toMatch(/@property --pms-count \{[^}]*syntax: "<integer>";/);
  });

  it("counts from zero to the value, and draws the suffix after it", () => {
    expect(css).toMatch(/@keyframes pms-count-up \{\s*from \{\s*--pms-count: 0;/);
    expect(utility("count-up")).toContain("--pms-count: var(--pms-count-to);");
    expect(utility("count-up")).toContain("content: counter(pms-count) attr(data-suffix);");
  });

  it("grows a bar from its left edge without a layout change", () => {
    expect(css).toMatch(/@keyframes pms-bar-grow \{\s*from \{\s*scale: 0 1;/);
    expect(utility("bar-grow")).toContain("transform-origin: left;");
  });

  it.each(["count-up", "bar-grow"])("shows the final state at once for reduced motion: %s", (name) => {
    expect(utility(name)).toMatch(/prefers-reduced-motion: reduce\)\s*\{\s*animation: none;/);
    expect(utility(name)).toContain("var(--pms-motion-data) var(--ease-pms-enter)");
  });
});
