"use client";

import { useEffect, useRef, type RefObject } from "react";
import Link from "next/link";
import { XIcon } from "lucide-react";

import { StatusBadge } from "@/components/atoms/status-badge";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerClose, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";
import type { HistoryGroup } from "@/utils/history-groups";

interface HistoryPanelProps {
  id: string;
  title: string;
  groups: readonly HistoryGroup[];
  open: boolean;
  onClose: () => void;
  emptyMessage?: string;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

const HEADER_CLASS = "flex min-h-pms-header shrink-0 items-center justify-between gap-2 border-b border-border px-4";
const CLOSE_CLASS = "min-h-pms-touch min-w-pms-touch";

function HistoryRows({ groups, title, isMobile }: { groups: readonly HistoryGroup[]; title: string; isMobile: boolean }) {
  const hasLinks = groups.some(({ entries }) => entries.some(({ href }) => href));
  return (
    <div role="region" aria-label={title} tabIndex={hasLinks ? undefined : 0}
      className="min-h-0 overflow-y-auto divide-y divide-border focus-visible:-outline-offset-2">
      {groups.map(({ label, entries }) => (
        <section key={label} className="py-2">
          <h3 className="px-4 py-2 text-pms-label uppercase tracking-wide text-muted-foreground">{label}</h3>
          <ul>
            {entries.map(({ title, person, occurredAt, time, href, isCurrent, isShown, reason }, index) => {
              const content = (
                <>
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className={`font-semibold wrap-break-word${isMobile ? " min-w-0" : ""}`}>{title}</span>
                    {isCurrent && <StatusBadge label="Current Version" tone="complete" />}
                    {time && <time dateTime={occurredAt ?? undefined} className="ml-auto whitespace-nowrap text-pms-label text-muted-foreground">{time}</time>}
                  </div>
                  <p className="mt-1 wrap-break-word text-muted-foreground">{person}</p>
                  {reason && <p className="mt-1 wrap-break-word">{reason}</p>}
                </>
              );
              const rowClass = `relative block min-h-pms-touch rounded-pms-control px-5 py-3 text-pms-table ${isShown ? "bg-muted/50 before:absolute before:inset-y-2 before:start-2 before:w-0.5 before:rounded-full before:bg-primary" : ""}`;
              return (
                <li key={`${title}-${occurredAt}-${index}`} className="px-2">
                  {href ? (
                    <Link href={href} aria-current={isShown ? "page" : undefined} className={`${rowClass} hover:bg-muted/50 focus-visible:-outline-offset-2`}>
                      {content}
                    </Link>
                  ) : <div className={rowClass}>{content}</div>}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function HistoryPanel({ id, title, groups, open, onClose, triggerRef, emptyMessage }: HistoryPanelProps) {
  const isMobile = useIsMobile();
  const closeRef = useRef<HTMLButtonElement>(null);

  const rows = groups.length > 0 ? <HistoryRows groups={groups} title={title} isMobile={isMobile} /> : (
    emptyMessage && <p className="px-4 py-3 text-pms-table text-muted-foreground">{emptyMessage}</p>
  );

  function close() {
    onClose();
    triggerRef.current?.focus();
  }

  useEffect(() => {
    if (!open || isMobile) return;
    closeRef.current?.focus();
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (event.target instanceof Element && event.target.closest("[aria-modal=true]")) return;
      onClose();
      triggerRef.current?.focus();
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [isMobile, onClose, open, triggerRef]);

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={(next) => { if (!next) onClose(); }} swipeDirection="right">
        <DrawerContent id={id} finalFocus={triggerRef} className="shadow-pms-overlay">
          <div className={HEADER_CLASS}>
            <DrawerTitle className="text-pms-section-title">{title}</DrawerTitle>
            <DrawerClose render={<Button variant="ghost" size="icon" className={CLOSE_CLASS} aria-label="Close" />}>
              <XIcon aria-hidden="true" />
            </DrawerClose>
          </div>
          {rows}
        </DrawerContent>
      </Drawer>
    );
  }

  if (!open) return null;

  return (
    <aside id={id} aria-labelledby={`${id}-title`} className="flex min-h-0 w-1/3 max-w-sm shrink-0 animate-in flex-col border-s border-border bg-card duration-(--pms-motion-disclosure) ease-pms-enter fade-in-0 slide-in-from-right-2">
      <div className={HEADER_CLASS}>
        <h2 id={`${id}-title`} className="text-pms-section-title">{title}</h2>
        <Button variant="ghost" size="icon" className={CLOSE_CLASS} aria-label="Close" ref={closeRef} onClick={close}>
          <XIcon aria-hidden="true" />
        </Button>
      </div>
      {rows}
    </aside>
  );
}
