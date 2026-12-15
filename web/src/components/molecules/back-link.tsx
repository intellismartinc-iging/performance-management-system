import { ChevronLeftIcon } from "lucide-react";
import type { ComponentProps } from "react";

import { GuardedLink } from "@/components/molecules/guarded-link";

/*
 * The way back to the page before: one look for the whole app (web/DESIGN.md). The words are in the
 * link color. A hover darkens them and moves the arrow 2 px, a press darkens them more. There is no
 * fill, because the link color on the muted fill is about 4.4 to 1, computed by hand, and no underline. The focus is the
 * outline of the app.
 */
const BACK_LINK_CLASS =
  "group/back inline-flex min-h-pms-touch w-fit items-center gap-1 rounded-pms-control text-pms-label text-primary transition-[filter] duration-(--pms-motion-feedback) hover:brightness-90 active:brightness-75 motion-reduce:transition-none";
const ARROW_CLASS = "size-4 transition-transform duration-(--pms-motion-feedback) group-hover/back:-translate-x-0.5 motion-reduce:transition-none";

interface BackLinkProps extends Omit<ComponentProps<typeof GuardedLink>, "children" | "className"> {
  /** The words, for example "Back to Reviews". */
  label: string;
}

/**
 * A link back to the page before. It waits for the question of a form with unsaved work around it
 * (`GuardedLink`). Every other prop goes to the link: a caller keeps its own `onClick` and `prefetch`.
 */
export function BackLink({ label, ...props }: BackLinkProps) {
  return (
    <GuardedLink data-slot="back-link" className={BACK_LINK_CLASS} {...props}>
      <ChevronLeftIcon aria-hidden="true" className={ARROW_CLASS} />
      {label}
    </GuardedLink>
  );
}

/** The way back where the page does not leave but changes what it shows, for example a preview. The same look as the link. */
export function BackButton({ label, ...props }: Omit<ComponentProps<"button">, "children" | "className"> & { label: string }) {
  return (
    <button type="button" data-slot="back-link" className={BACK_LINK_CLASS} {...props}>
      <ChevronLeftIcon aria-hidden="true" className={ARROW_CLASS} />
      {label}
    </button>
  );
}

/** The place of the link while the page loads: the same box and the same words, with nowhere to go. */
export function BackLinkPlaceholder({ label }: { label: string }) {
  return (
    <span data-slot="back-link" aria-hidden="true" className={BACK_LINK_CLASS}>
      <ChevronLeftIcon aria-hidden="true" className="size-4" />
      {label}
    </span>
  );
}
