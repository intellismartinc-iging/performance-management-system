/**
 * The props of an element tree as text, as the page payload carries them to the browser. Use it on
 * what a server component returns, to prove that a value or a key never leaves the server.
 *
 * A server component named in `serverOnly` is rendered on the server: its own props never travel,
 * only the elements handed through it.
 */
export function payloadOf(tree: unknown, serverOnly: readonly unknown[] = []): string {
  const seen = new WeakSet<object>();
  return JSON.stringify(tree, (key, value: unknown) => {
    // React keeps its own bookkeeping under underscore keys, with cycles.
    if (key.startsWith("_")) return undefined;
    if (typeof value === "object" && value !== null) {
      if (seen.has(value)) return undefined;
      seen.add(value);
      if (isElement(value) && serverOnly.includes(value.type)) return Object.values(value.props).flat().filter(isElement);
    }
    return value;
  });
}

const isElement = (value: unknown): value is { type: unknown; props: object } =>
  typeof value === "object" && value !== null && "$$typeof" in value;
