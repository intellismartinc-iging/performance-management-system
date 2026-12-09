"use client";

import { Bell } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { CycleAttention } from "@/features/review-cycles/components/cycle-attention";
import { loadCycleAttention } from "@/features/review-cycles/services/attention-action";

type AttentionResult = Awaited<ReturnType<typeof loadCycleAttention>>;

export function WorkspaceNotifications({ canViewCycleAttention }: { canViewCycleAttention: boolean }) {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<AttentionResult | null>(null);
  const pending = useRef(false);
  const title = useRef<HTMLHeadingElement>(null);

  async function loadAttention() {
    if (pending.current) return;

    pending.current = true;
    setResult(null);
    try {
      setResult(await loadCycleAttention());
    } catch {
      setResult({ kind: "unavailable" });
    } finally {
      pending.current = false;
    }
  }

  function changeOpen(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen && canViewCycleAttention) void loadAttention();
  }

  return (
    <Popover open={open} onOpenChange={changeOpen}>
      <PopoverTrigger
        aria-label="Notifications"
        render={<Button type="button" variant="plain" size="icon" className="min-h-pms-touch min-w-pms-touch" />}
      >
        <Bell aria-hidden="true" className="size-pms-icon-control" />
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-80 max-w-(--available-width) max-h-(--available-height) overflow-auto rounded-pms-overlay p-3"
      >
        <PopoverTitle ref={title} tabIndex={-1} className="shrink-0 text-pms-section-title">Notifications</PopoverTitle>
        {!canViewCycleAttention ? (
          <p className="text-pms-label text-muted-foreground">No notifications.</p>
        ) : result?.kind === "ok" ? (
          <CycleAttention items={result.data} onNavigate={() => setOpen(false)} />
        ) : (
          <section aria-label="Needs attention">
            <h3 className="text-pms-body font-semibold">Needs attention</h3>
            <p role="status" className="text-pms-label text-muted-foreground">
              {result === null ? "Loading cycle attention…" : "Cycle attention could not be loaded."}
            </p>
            {result !== null && (
              <Button
                type="button"
                variant="outline"
                className="mt-2 min-h-pms-touch rounded-pms-control"
                onClick={() => {
                  title.current?.focus();
                  void loadAttention();
                }}
              >
                Try again
              </Button>
            )}
          </section>
        )}
      </PopoverContent>
    </Popover>
  );
}
