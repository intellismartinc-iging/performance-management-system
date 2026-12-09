import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const APP = join(__dirname, "../../src/app");

function filesIn(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesIn(path) : [path];
  });
}

const pages = filesIn(APP).filter((file) => /[\\/]page\.tsx$/.test(file));
const shown = (file: string) => file.slice(APP.length + 1).replaceAll("\\", "/");

/**
 * Every wait is a skeleton that mirrors the page: never a sentence of "Loading...", and never a blank
 * (user, 2026-12-09). A blank is allowed only where the thing that loads is a small control, such as a
 * line under a heading or a button of the header, and then it names the component that loads.
 */
describe("the loading states of the pages", () => {
  it("never show a sentence as a status of loading", () => {
    const found = pages.filter((file) => /<p\s+role="status"/.test(readFileSync(file, "utf8"))).map(shown);

    expect(found).toEqual([]);
  });

  // A header action and a description have a placeholder of their own (HeaderActionSkeleton, InlineSkeleton).
  it("never leave a blank where a body or a form loads", () => {
    const blanks: string[] = [];
    for (const file of pages) {
      const source = readFileSync(file, "utf8");
      for (const [, loads] of source.matchAll(/<Suspense fallback=\{null\}>\s*<(\w+)/g)) {
        if (!/(Action|Description)$/.test(loads!)) blanks.push(`${shown(file)}: ${loads}`);
      }
    }

    expect(blanks).toEqual([]);
  });

  it("have a loading file beside every page that waits for data, or a skeleton as its fallback", () => {
    const bare = pages
      .filter((file) => /<Suspense/.test(readFileSync(file, "utf8")))
      .filter((file) => !/fallback=\{\s*<(\w|>)/.test(readFileSync(file, "utf8")))
      .map(shown);

    expect(bare).toEqual([]);
  });
});
