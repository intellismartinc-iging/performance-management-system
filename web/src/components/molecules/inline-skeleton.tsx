/**
 * A bar for a place inside a line of text, such as the description under a heading. `Skeleton` is a
 * `div`, which a `p` cannot hold: a bar there would break the page when it hydrates.
 */
export function InlineSkeleton({ className = "w-28" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      data-slot="skeleton"
      className={`inline-block h-[1lh] animate-pulse rounded-md bg-muted align-top motion-reduce:animate-none ${className}`}
    />
  );
}
