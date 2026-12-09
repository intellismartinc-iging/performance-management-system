import { render, screen } from "@testing-library/react";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const UI = join(__dirname, "../../src/components/ui");
const globals = readFileSync(join(__dirname, "../../src/app/globals.css"), "utf8");

// `pointer-events-none` on a disabled control cancels its own `cursor-not-allowed`: the pointer goes to
// the parent, so the arrow shows and not the sign (found on Recorded By, 2026-12-09).
describe("a disabled control keeps the pointer", () => {
  const files = readdirSync(UI).filter((name) => name.endsWith(".tsx"));

  it.each(files)("%s never turns pointer events off behind a disabled variant", (name) => {
    const source = readFileSync(join(UI, name), "utf8");

    expect(source).not.toMatch(/(?:disabled|data-disabled|aria-disabled):pointer-events-none/);
  });
});

describe("the hover and press variants", () => {
  // The pointer reaches a disabled control now, so hover and press must skip it. One override of the two
  // variants does it for every class string, including the ones a caller sets (the sort button).
  it.each(["hover", "active"])("%s skips a disabled element, in one place", (variant) => {
    const definition = new RegExp(`@custom-variant ${variant}\\b[^;]*?(?:\\{[\\s\\S]*?\\}\\s*\\}|\\([^;]*\\);)`).exec(globals)?.[0] ?? "";

    expect(definition).toContain(":disabled");
    expect(definition).toContain("[data-disabled]");
    expect(definition).toContain('[aria-disabled="true"]');
  });

  it("keeps the hover media query, so a touch screen never sticks on hover", () => {
    const definition = /@custom-variant hover\b[\s\S]*?\}\s*\}/.exec(globals)?.[0] ?? "";

    expect(definition).toContain("@media (hover: hover)");
  });
});

describe("the sign of a disabled control", () => {
  it("shows not-allowed on a disabled Input, with no color override of its own", () => {
    render(<Input aria-label="Recorded By" disabled value="Lebron James" readOnly />);

    expect(screen.getByLabelText("Recorded By")).toHaveClass("disabled:cursor-not-allowed");
    expect(screen.getByLabelText("Recorded By")).not.toHaveClass("disabled:pointer-events-none");
  });

  it("shows not-allowed on a disabled Textarea", () => {
    render(<Textarea aria-label="Reason" disabled />);

    expect(screen.getByLabelText("Reason")).toHaveClass("disabled:cursor-not-allowed");
  });

  it("shows not-allowed on a disabled Button, and on one that stays focusable", () => {
    render(
      <>
        <Button disabled>Save</Button>
        <Button disabled focusableWhenDisabled>
          Submit
        </Button>
      </>,
    );

    for (const name of ["Save", "Submit"]) {
      const classes = screen.getByRole("button", { name }).className;
      expect(classes).toMatch(/(?:disabled|data-disabled):cursor-not-allowed/);
      expect(classes).not.toMatch(/(?:disabled|data-disabled|aria-disabled):pointer-events-none/);
    }
  });

  it("gives a link that looks like a button the same sign, for an aria-disabled one", () => {
    expect(buttonVariants()).toContain("aria-disabled:cursor-not-allowed");
  });
});
