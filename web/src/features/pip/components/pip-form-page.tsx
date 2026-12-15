import { ChevronLeftIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { PageHeader } from "@/components/molecules/page-header";
import { buttonVariants } from "@/components/ui/button";

interface PipFormPageProps {
  title: string;
  description?: string;
  backHref: string;
  backLabel?: string;
  action?: ReactNode;
  children: ReactNode;
}

/** The boxes of the page, shared with its loading state so that the two never drift apart. */
// The head stays put only where there is room (`pinned`). Elsewhere the page scrolls as one box.
export const PIP_FORM_PAGE_CLASS = "flex min-w-0 flex-col gap-5 px-pms-gutter pt-3 sm:pt-5 pinned:h-full pinned:min-h-0";
export const PIP_FORM_HEAD_CLASS = "grid shrink-0 gap-1 pb-2";
export const PIP_FORM_BODY_CLASS =
  "min-w-0 flex-1 pb-6 focus-visible:-outline-offset-2 pinned:min-h-0 pinned:overflow-y-auto pinned:overscroll-contain";
export const PIP_BACK_LINK_CLASS = "min-h-pms-touch w-fit text-primary";
/** The card of a form of PIP: the enrollment, and the details of a plan. */
export const PIP_FORM_CARD_CLASS = "grid gap-5 rounded-pms-card border border-border bg-card p-5";

export function PipFormPage({ title, description, backHref, backLabel = "Back to Plan", action, children }: PipFormPageProps) {
  return (
    <div className={PIP_FORM_PAGE_CLASS}>
      <div className={PIP_FORM_HEAD_CLASS}>
        <Link href={backHref} prefetch={false} className={buttonVariants({ variant: "ghost", className: PIP_BACK_LINK_CLASS })}>
          <ChevronLeftIcon aria-hidden="true" />{backLabel}
        </Link>
        <PageHeader title={title} description={description} actions={action} />
      </div>
      <div data-slot="pip-form-body" role="region" aria-label={`${title} content`} tabIndex={0}
        className={PIP_FORM_BODY_CLASS}>
        {children}
      </div>
    </div>
  );
}
