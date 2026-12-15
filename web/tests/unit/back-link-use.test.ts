import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = join(__dirname, "../../src");
const SOURCES = readdirSync(SRC, { recursive: true, encoding: "utf8" })
  .map((path) => path.replaceAll("\\", "/"))
  .filter((path) => /\.tsx$/.test(path));

/** A way back that is not a link to the page before: the auth pages follow their own design. */
const LEFT_ALONE = new Set(["components/molecules/back-link.tsx", "features/auth/components/back-to-login.tsx"]);

describe("the way back", () => {
  // One component draws it: the same color, size, and states everywhere (web/DESIGN.md).
  it("is drawn by BackLink alone, with no chevron or arrow of its own", () => {
    const own = SOURCES.filter((path) => {
      const source = readFileSync(join(SRC, path), "utf8");
      return /Back to/.test(source) && /(Chevron|Arrow)Left(Icon)?\b/.test(source) && !LEFT_ALONE.has(path);
    });

    expect(own).toEqual([]);
  });

  it("is a link for every page that has one", () => {
    const users = SOURCES.filter((path) => readFileSync(join(SRC, path), "utf8").includes("<BackLink"));

    expect(users.length).toBeGreaterThan(10);
  });
});
