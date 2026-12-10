import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { useId, type ReactNode } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { Empty, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { CARD_HOVER_CLASS } from "@/constants/card-motion";

interface PanelProps {
  title: string;
  /** Where "View All" leads. */
  href?: string;
  children: ReactNode;
}

/** The link style of a panel: blue words and an arrow. */
export const PANEL_LINK_CLASS =
  "inline-flex shrink-0 items-center gap-1 rounded-pms-tag text-pms-label font-semibold text-primary hover:underline";

/** One box of the dashboard: a heading that names it, and its body. It stays on screen when empty. */
export function Panel({ title, href, children }: PanelProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="min-w-0">
      <Card className={`h-full ${CARD_HOVER_CLASS}`}>
        <CardContent className="flex h-full flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <h2 id={headingId} className="text-pms-body font-semibold">
              {title}
            </h2>
            {href && (
              <Link href={href} className={PANEL_LINK_CLASS} aria-label={`View all: ${title}`}>
                View All <ArrowRightIcon aria-hidden="true" className="size-pms-icon-inline" />
              </Link>
            )}
          </div>
          {children}
        </CardContent>
      </Card>
    </section>
  );
}

/** What a panel says when it has nothing to show. It takes the room that the content would. */
export function PanelEmpty({ message }: { message: string }) {
  return (
    <Empty className="min-h-40 flex-1">
      <EmptyHeader>
        <EmptyTitle className="text-pms-label font-normal text-muted-foreground">{message}</EmptyTitle>
      </EmptyHeader>
    </Empty>
  );
}
