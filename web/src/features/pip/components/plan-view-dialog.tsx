"use client";

import { CirclePlusIcon, SquarePenIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";

import { ConfirmationDialog } from "@/components/molecules/confirmation-dialog";
import {
  DIALOG_BOX_CLASS, DIALOG_CLOSE_CLASS, DIALOG_FOOTER_CLASS,
} from "@/components/molecules/dialog-layout";
import { ReasonDialog } from "@/components/molecules/reason-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ResultAlert } from "@/features/pip/components/result-alert";
import type { PipActionResult } from "@/features/pip/services/pip-actions";

type Confirmation = "activate" | "cancel" | "close";

interface PlanViewDialogProps {
  title: string;
  subtitle?: string;
  closeHref: string;
  planId?: string;
  children: ReactNode;
  history?: ReactNode;
  version?: string;
  planning?: {
    label: "Edit Weekly Plan" | "Add Weekly Section";
    href: string;
    showEmptyPrompt: boolean;
  };
  actions?: {
    activation: "ready" | "needs-planning" | "hidden";
    activate: () => Promise<PipActionResult>;
    cancel: (input: { cancelReason: string }) => Promise<PipActionResult>;
    close?: (input: { completionNote: string }) => Promise<PipActionResult>;
  };
}

export function PlanViewDialog({ title, subtitle, closeHref, planId, children, history, version, planning, actions }: PlanViewDialogProps) {
  const popup = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const feedbackTarget = useRef<HTMLDivElement>(null);
  const confirmationTrigger = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [result, setResult] = useState<{ version?: string; feedback: PipActionResult } | null>(null);
  const [isPending, startTransition] = useTransition();
  const closePlan = actions?.close;
  const feedback = result?.version === version ? result?.feedback : undefined;

  useEffect(() => {
    if (!feedback?.message || confirmation !== null) return;
    const frame = requestAnimationFrame(() => feedbackTarget.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [feedback, confirmation]);

  function openConfirmation(next: Confirmation, trigger: HTMLButtonElement) {
    confirmationTrigger.current = trigger;
    setConfirmation(next);
  }

  function run(action: () => Promise<PipActionResult>) {
    confirmationTrigger.current = closeButton.current;
    setConfirmation(null);
    setResult(null);
    startTransition(async () => setResult({ version, feedback: await action() }));
  }

  return (
    <>
      <Dialog open={confirmation === null} onOpenChange={(open) => {
        if (!open && confirmation === null) router.replace(closeHref, { scroll: false });
      }}>
        <DialogContent ref={popup} showCloseButton={false} keepMounted
          initialFocus={() => feedbackTarget.current ?? confirmationTrigger.current ?? true}
          finalFocus={() => confirmation === null && (planId ? document.getElementById("pip-row-" + planId) ?? true : true)}
          className={`${DIALOG_BOX_CLASS} flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden sm:max-w-5xl`}>
          <DialogHeader className="flex shrink-0 flex-row items-center justify-between gap-3 border-b border-border py-5 pl-4 pr-2 sm:pl-5">
            <div className="grid min-w-0 gap-1">
              <DialogTitle className="wrap-anywhere text-(length:--text-pms-section-title) leading-tight font-semibold">{title}</DialogTitle>
              <DialogDescription className={subtitle ? "wrap-anywhere text-(length:--text-pms-label) leading-normal font-normal text-(color:--pms-subtitle)" : "sr-only"}>
                {subtitle ?? "Performance improvement plan details"}
              </DialogDescription>
            </div>
            <div className="flex shrink-0">
              {planning && (
                <Tooltip>
                  <TooltipTrigger render={
                    <Link href={planning.href} prefetch={false} aria-label={planning.label}
                      className={buttonVariants({ variant: "ghost", size: "icon", className: `${DIALOG_CLOSE_CLASS} text-primary` })} />
                  }>
                    {planning.label === "Edit Weekly Plan" ? <SquarePenIcon aria-hidden="true" /> : <CirclePlusIcon aria-hidden="true" />}
                  </TooltipTrigger>
                  <TooltipContent container={popup} side="bottom">{planning.label}</TooltipContent>
                </Tooltip>
              )}
              <DialogClose render={<Button type="button" variant="ghost" size="icon" className={DIALOG_CLOSE_CLASS} aria-label="Close" ref={closeButton} />}>
                <XIcon aria-hidden="true" />
              </DialogClose>
            </div>
          </DialogHeader>
          <div data-slot="pip-dialog-body" className="min-h-0 min-w-0 overflow-y-auto overscroll-contain bg-background p-4 sm:p-5">
            <div className="grid gap-4">
              {feedback?.message && (
                <div tabIndex={-1} ref={feedbackTarget}>
                  <ResultAlert result={feedback} />
                </div>
              )}
              {children}
              {planning?.showEmptyPrompt && (
                <section className="grid justify-items-center gap-3 rounded-pms-card border border-border bg-card p-5 text-center">
                  <h3 className="text-pms-body font-semibold">No weekly sections configured yet</h3>
                  <p className="text-pms-label text-muted-foreground">Add weekly goals, success criteria, and deliverables.</p>
                  <Link href={planning.href} prefetch={false} className={buttonVariants({ className: "min-h-pms-touch" })}>Configure Weekly Plan</Link>
                </section>
              )}
              {history}
            </div>
          </div>
          {actions && (
            <DialogFooter className={`${DIALOG_FOOTER_CLASS} shrink-0 flex-row flex-wrap items-center justify-end`}>
              {actions.activation === "needs-planning" && (
                <p id="pip-activation-help" className="me-auto text-pms-label text-muted-foreground">
                  Configure the weekly plan before activating.
                </p>
              )}
              <Button variant="outline" className="min-h-pms-touch" disabled={isPending} onClick={(event) => openConfirmation("cancel", event.currentTarget)}>
                Cancel PIP
              </Button>
              {actions.activation !== "hidden" && (
                <Button className="min-h-pms-touch" disabled={isPending || actions.activation === "needs-planning"}
                  focusableWhenDisabled aria-describedby={actions.activation === "needs-planning" ? "pip-activation-help" : undefined}
                  onClick={(event) => openConfirmation("activate", event.currentTarget)}>
                  Activate PIP
                </Button>
              )}
              {closePlan && (
                <Button className="min-h-pms-touch" disabled={isPending} onClick={(event) => openConfirmation("close", event.currentTarget)}>Close Plan</Button>
              )}
            </DialogFooter>
          )}
        </DialogContent>

      </Dialog>
      {actions && confirmation === "activate" && (
        <ConfirmationDialog open title="Activate PIP?"
          description="The employee will be notified. Weekly goals, dates, support, and targets will be locked. You can add follow-up weeks later with a reason."
          confirmLabel="Activate PIP" cancelLabel="Keep Editing"
          onClose={() => setConfirmation(null)} onConfirm={() => run(actions.activate)} />
      )}
      {actions && confirmation === "cancel" && (
        <ReasonDialog open title="Cancel PIP"
          description="Cancel this plan? This action cannot be undone."
          reasonLabel="Cancellation Reason" placeholder="Enter description" cancelLabel="Close"
          confirmLabel="Confirm" isDestructive onClose={() => setConfirmation(null)}
          onConfirm={(cancelReason) => run(() => actions.cancel({ cancelReason }))} />
      )}
      {closePlan && confirmation === "close" && (
        <ReasonDialog open title="Close Plan?"
          description="Every week must be assessed. The outcome follows the latest week of each chain."
          reasonLabel="Completion Note" confirmLabel="Close Plan" onClose={() => setConfirmation(null)}
          onConfirm={(completionNote) => run(() => closePlan({ completionNote }))} />
      )}
    </>
  );
}
