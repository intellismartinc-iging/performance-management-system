import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = join(__dirname, "../../src");

function filesIn(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesIn(path) : /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

const isClient = (source: string) => /^\s*["']use client["']/.test(source);

function resolve(from: string): string | null {
  const base = join(SRC, from.slice(2));
  return [`${base}.tsx`, `${base}.ts`, join(base, "index.tsx"), join(base, "index.ts")].find(existsSync) ?? null;
}

/**
 * A server component that imports a value from a "use client" file gets a reference to the client, not the value:
 * a class string becomes a function, and the page renders with a broken class (found on the record form skeleton,
 * 2026-12-09; jsdom cannot see it). A constant that both sides read lives in a file with no directive.
 */
describe("the constants that a server file reads", () => {
  it("never come from a file marked use client", () => {
    const found: string[] = [];
    for (const file of filesIn(SRC)) {
      const source = readFileSync(file, "utf8");
      if (isClient(source)) continue;
      for (const [, names, from] of source.matchAll(/import\s*\{([^}]*)\}\s*from\s*"(@\/[^"]+)"/g)) {
        const target = resolve(from!);
        if (!target || !isClient(readFileSync(target, "utf8"))) continue;
        for (const name of names!.split(",").map((part) => part.replace(/^type\s+/, "").trim())) {
          if (/^[A-Z][A-Z0-9_]+$/.test(name)) found.push(`${file.slice(SRC.length + 1)} imports ${name} from ${from}`);
        }
      }
    }

    expect(found).toEqual([]);
  });
});
