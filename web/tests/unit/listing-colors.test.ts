import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import {
  ACCOMPLISHMENT_STATUS_TONES,
  CYCLE_STATUS_TONES,
  EMPLOYEE_STATUS_TONES,
  EVALUATION_STATUS_TONES,
  GOAL_STATUS_TONES,
  MANAGER_ASSIGNMENT_STATUS_TONES,
  NTE_STATUS_TONES,
  PIP_STATUS_TONES,
  PIP_WEEK_STATUS_TONES,
  TEMPLATE_VERSION_STATUS_TONES,
} from "@/constants/domain-labels";
import { BLOCKS, channels, color, contrast, declared, toHex } from "../helpers/css-color";

const read = (path: string) => readFileSync(join(__dirname, "../../src", path), "utf8");
const globals = read("app/globals.css");

// The designer document "PMS Design Color System" (2026-12-15), copied as it stands.
describe("the designer palette", () => {
  it.each([
    ["--base-primary", "#2589e3"],
    ["--base-secondary", "#e5f1fc"],
    ["--base-on-primary", "#ffffff"],
    ["--base-on-secondary", "#22638f"],
    ["--base-on-surface", "#0f172a"],
    ["--base-on-surface-variant", "#475569"],
    ["--base-on-surface-muted", "#64748b"],
    ["--base-surface", "#ffffff"],
    ["--base-surface-variant", "#f8fafc"],
    ["--base-gray", "#f1f3f5"],
    ["--base-outline", "#cbd5e1"],
    ["--base-outline-variant", "#e2e8f0"],
  ])("holds %s as %s", (name, hex) => {
    expect(color("light", name)).toBe(hex);
  });

  // BG, text, chart, border. The document gives green no chart color.
  it.each([
    ["gray", "#f4f7fa", "#64748b", "#64748b", "#d8e0ea"],
    ["violet", "#f5f3ff", "#8255ce", "#8255ce", "#ddd6fe"],
    ["green", "#ecfdf5", "#059669", null, "#a7f3d0"],
    ["blue", "#f2f8fe", "#2589e3", "#2589e3", "#c0dffa"],
    ["red", "#fef2f2", "#dc2626", "#dc2626", "#fecaca"],
    ["yellow", "#fffbeb", "#d97706", "#f2a900", "#fde68a"],
    ["orange", "#fff7ed", "#e06d1b", "#e06d1b", "#fed7aa"],
  ])("holds the %s family", (family, bg, text, chart, border) => {
    expect(color("light", `--status-${family}-bg`)).toBe(bg);
    expect(color("light", `--status-${family}-text`)).toBe(text);
    if (chart) expect(color("light", `--status-${family}-chart`)).toBe(chart);
    expect(color("light", `--status-${family}-border`)).toBe(border);
  });
});

// A component reads a tone by what it means. Each tone points at one family of the palette.
describe.each([
  ["neutral", "gray"],
  ["queued", "violet"],
  ["assigned", "green"],
  ["complete", "blue"],
  ["alert", "red"],
  ["active", "yellow"],
  ["returned", "orange"],
])("the %s tone", (tone, family) => {
  const role = `--pms-review-${tone}`;

  it(`takes the fill, the edge, and the chart color of the ${family} family`, () => {
    expect(color("light", `${role}-surface`)).toBe(color("light", `--status-${family}-bg`));
    expect(color("light", `${role}-border`)).toBe(color("light", `--status-${family}-border`));
    expect(color("light", `${role}-accent`)).toBe(color("light", `--status-${family}-${family === "green" ? "text" : "chart"}`));
  });

  it("reads at 4.5 to 1 on its fill, the same in both themes", () => {
    expect(declared("light", `${role}-ink`)).toContain(`var(--status-${family}-text)`);
    expect(contrast(color("light", `${role}-ink`), color("light", `${role}-surface`))).toBeGreaterThanOrEqual(4.5);
    expect(BLOCKS.dark).not.toContain(`${role}-`);
  });
});

describe("the roles", () => {
  it.each([
    ["--primary", "#2589e3"],
    ["--pms-button", "#2589e3"],
    ["--pms-canvas", "#f8fafc"],
    ["--pms-divider", "#e2e8f0"],
    ["--pms-table-header", "#e5f1fc"],
    ["--pms-table-header-text", "#22638f"],
    ["--pms-tab-active-text", "#22638f"],
    ["--foreground", "#0f172a"],
    ["--secondary", "#e5f1fc"],
    ["--secondary-foreground", "#22638f"],
    ["--muted", "#f1f3f5"],
    // Darker than the outline of the document, so that the edge of a field shows (the user chose it).
    ["--pms-control-border", "#778699"],
  ])("sets %s to %s in light", (name, hex) => {
    expect(color("light", name)).toBe(hex);
  });

  it("keeps the fill of the designer in the dark theme too", () => {
    expect(color("dark", "--primary")).toBe("#2589e3");
    expect(color("dark", "--pms-button")).toBe("#2589e3");
  });

  it("writes text in the link color and keeps the fill color for fills", () => {
    expect(globals).toContain("--text-color-primary: var(--pms-link);");
    expect(color("light", "--pms-link")).toBe("#1f74c1");
  });
});

describe("contrast", () => {
  it.each([
    ["light", "--muted-foreground", "--pms-surface"],
    ["light", "--muted-foreground", "--pms-canvas"],
    ["light", "--muted-foreground", "--muted"],
    ["light", "--muted-foreground", "--secondary"],
    ["light", "--pms-subtitle", "--pms-canvas"],
    ["light", "--pms-link", "--pms-surface"],
    ["light", "--pms-link", "--pms-canvas"],
    ["light", "--pms-table-header-text", "--pms-table-header"],
    ["light", "--pms-table-header-text", "--pms-table-header-hover"],
    ["light", "--pms-tab-active-text", "--pms-canvas"],
    ["light", "--pms-nav-current-text", "--pms-nav-current"],
    ["dark", "--pms-link", "--pms-canvas"],
    ["dark", "--pms-link", "--pms-panel"],
    ["dark", "--pms-link", "--pms-floating"],
    ["dark", "--pms-table-header-text", "--pms-table-header"],
    ["dark", "--pms-table-header-text", "--pms-table-header-hover"],
    ["dark", "--pms-tab-active-text", "--pms-canvas"],
    ["dark", "--pms-nav-current-text", "--pms-nav-current"],
  ] as const)("keeps %s %s on %s at 4.5 to 1 or better", (theme, text, surface) => {
    expect(contrast(color(theme, text), color(theme, surface))).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ["light", "--pms-focus"],
    ["light", "--pms-control-border"],
    ["dark", "--pms-focus"],
    ["dark", "--pms-control-border"],
  ] as const)("shows the %s %s at 3 to 1 on the canvas and the panel", (theme, edge) => {
    for (const surface of ["--pms-canvas", "--pms-panel"]) {
      expect(contrast(color(theme, edge), color(theme, surface)), surface).toBeGreaterThanOrEqual(3);
    }
  });

  // The one exception: white on the designer blue is 3.64 to 1. The user chose it on 2026-12-15.
  it("keeps white on the designer blue of a button, recorded as below 4.5 to 1", () => {
    const ratio = contrast(color("light", "--pms-text-on-action"), color("light", "--pms-button"));

    expect(ratio).toBeGreaterThanOrEqual(3);
    expect(ratio).toBeLessThan(4.5);
  });
});

describe("the family of each status", () => {
  it.each([
    ["review cycle", CYCLE_STATUS_TONES, { draft: "neutral", scheduled: "queued", active: "assigned", completed: "complete", cancelled: "alert" }],
    ["evaluation", EVALUATION_STATUS_TONES, { locked: "neutral", not_started: "neutral", in_progress: "active", submitted: "queued", completed: "complete" }],
    ["template version", TEMPLATE_VERSION_STATUS_TONES, { draft: "neutral", published: "complete" }],
    ["notice", NTE_STATUS_TONES, { draft: "neutral", issued: "assigned", responded: "queued", closed: "complete", cancelled: "alert" }],
    ["plan", PIP_STATUS_TONES, { awaiting_planning: "active", draft: "neutral", active: "active", completed: "complete", not_met: "alert", cancelled: "alert" }],
    ["plan week", PIP_WEEK_STATUS_TONES, { pending: "neutral", active: "active", completed: "complete", not_met: "alert" }],
    ["goal", GOAL_STATUS_TONES, { active: "active", pending_approval: "active", completed: "complete" }],
    ["accomplishment", ACCOMPLISHMENT_STATUS_TONES, { draft: "neutral", submitted: "queued", returned: "returned", verified: "complete" }],
    ["employee", EMPLOYEE_STATUS_TONES, { active: "assigned", inactive: "neutral" }],
    ["manager assignment", MANAGER_ASSIGNMENT_STATUS_TONES, { pending: "neutral", applied: "assigned", blocked: "alert", cancelled: "alert" }],
  ])("colors a %s as the document says", (_name, tones, expected) => {
    expect(tones).toEqual(expected);
  });
});

// The border of the step in progress marks where the review stands, not a status: it stays blue (2026-12-02).
it("draws the border of the step in progress in the blue of the designer", () => {
  expect(declared("light", "--pms-stage-active-border")).toBe("var(--status-blue-border)");
});

// The stage cards wash the accent of their tone over the panel. Text on them is the subtitle color.
describe("the stage card washes", () => {
  const source = read("features/review-cycles/components/review-assessment-header.tsx");
  const blend = (accent: string, panel: string, share: number) => {
    const under = channels(panel);
    return toHex(channels(accent).map((value, at) => value * share + (under[at] ?? 0) * (1 - share)));
  };

  // Panels and subtitle colors: white and the subtitle in light; #1b2534 and oklch(0.708 0 0), which is #a3a3a3, in dark.
  it.each([
    ["light", "#ffffff", color("light", "--pms-subtitle")],
    ["dark", "#1b2534", "#a3a3a3"],
  ])("keeps the subtitle text at 4.5 to 1 or better on every tone in the %s theme", (_theme, panel, text) => {
    // A card in progress has no wash: the pale badge of its tone is nearly the wash itself.
    expect(source).toMatch(/active: "border-\(color:--pms-stage-active-border\) bg-card"/);
    expect(contrast(text, panel)).toBeGreaterThanOrEqual(4.5);
    for (const tone of ["neutral", "queued", "complete"]) {
      const share = Number(new RegExp(`bg-\\(--pms-review-${tone}-accent\\)/(\\d+)`).exec(source)?.[1]) / 100;
      expect(share, tone).toBeGreaterThan(0);
      expect(contrast(text, blend(color("light", `--pms-review-${tone}-accent`), panel, share)), tone).toBeGreaterThanOrEqual(4.5);
    }
  });
});
