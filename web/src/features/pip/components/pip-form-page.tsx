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

export function PipFormPage({ title, description, backHref, backLabel = "Back to Plan", action, children }: PipFormPageProps) {
  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col gap-5 px-pms-gutter pt-3 sm:pt-5">
      <div className="grid shrink-0 gap-1 pb-2">
        <Link href={backHref} prefetch={false} className={buttonVariants({ variant: "ghost", className: "min-h-pms-touch w-fit text-primary" })}>
          <ChevronLeftIcon aria-hidden="true" />{backLabel}
        </Link>
        <PageHeader title={title} description={description} actions={action} />
      </div>
      <div data-slot="pip-form-body" role="region" aria-label={`${title} content`} tabIndex={0}
        className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain pb-6 focus-visible:-outline-offset-2">
        {children}
      </div>
    </div>
  );
}
