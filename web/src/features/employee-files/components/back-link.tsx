import { ChevronLeftIcon } from "lucide-react";

import { GuardedLink } from "@/components/molecules/guarded-link";

/** The box of the link, shared with the loading states. */
export const BACK_LINK_CLASS = "inline-flex min-h-pms-touch w-fit items-center gap-1 rounded-pms-control text-pms-label text-primary";

/** "Back to 202 Files", over the header. Inside a form with unsaved work it asks first. */
export function BackLink({ href }: { href: string }) {
  return (
    <GuardedLink href={href} className={BACK_LINK_CLASS}>
      <ChevronLeftIcon aria-hidden="true" className="size-4" />
      Back to 202 Files
    </GuardedLink>
  );
}

/** The place of the link while the page loads: the same box and the same words, with no address to go to. */
export function BackLinkPlaceholder() {
  return (
    <span className={BACK_LINK_CLASS}>
      <ChevronLeftIcon aria-hidden="true" className="size-4" />
      Back to 202 Files
    </span>
  );
}
