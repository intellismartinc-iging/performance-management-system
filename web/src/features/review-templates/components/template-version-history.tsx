"use client";

import { useCallback, useId, useRef, useState } from "react";
import type { TemplateVersionDto } from "@pms/shared-types";
import { HistoryIcon } from "lucide-react";

import { HistoryPanel } from "@/components/organisms/history-panel";
import { Button } from "@/components/ui/button";
import { groupHistoryEntries } from "@/utils/history-groups";

interface TemplateVersionHistoryOptions {
  versions?: readonly TemplateVersionDto[];
  href: string;
  shownVersion?: number;
}

export function useTemplateVersionHistory({ versions, href, shownVersion }: TemplateVersionHistoryOptions) {
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [openedAt, setOpenedAt] = useState<Date>();
  const open = openedAt !== undefined;
  const close = useCallback(() => setOpenedAt(undefined), []);

  if (!versions?.length) return {};

  const groups = openedAt ? groupHistoryEntries(versions.map(({ version, publishedAt, publishedByName, isCurrent }) => ({
    title: `Version ${version}`,
    person: publishedByName ?? "Not recorded",
    occurredAt: publishedAt,
    href: isCurrent ? href : `${href}?version=${version}`,
    isCurrent,
    isShown: shownVersion === undefined ? isCurrent : shownVersion === version,
  })), openedAt) : [];


  return {
    button: (
      <Button
        type="button"
        variant="ghost"
        ref={triggerRef}
        className={`min-h-pms-touch ${open ? "text-primary hover:text-primary" : ""}`}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpenedAt(open ? undefined : new Date())}
      >
        <HistoryIcon aria-hidden="true" />
        History
      </Button>
    ),
    panel: (
      <HistoryPanel id={id} title="Version History" groups={groups} open={open} onClose={close} triggerRef={triggerRef} />
    ),
  };
}
