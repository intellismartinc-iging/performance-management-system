"use client";

import { useState, type ReactNode } from "react";

import { ConfirmationDialog } from "@/components/molecules/confirmation-dialog";
import { Button } from "@/components/ui/button";
import { launchConfirmation } from "@/features/review-cycles/services/launch-confirmation";

interface LaunchNewCycleProps {
  cycleName: string;
  participantCount: number;
  isPending: boolean;
  /** Checks the draft, and shows what is wrong. True when the dialog may open. */
  onAsk: () => boolean;
  onConfirm: () => void;
  /** Save as Draft, which stands before Launch Cycle. */
  children: ReactNode;
}

/** Launch Cycle on a cycle that is not saved yet: a yes saves the draft, and then launches it. */
export function LaunchNewCycle({ cycleName, participantCount, isPending, onAsk, onConfirm, children }: LaunchNewCycleProps) {
  const [isAsking, setIsAsking] = useState(false);
  const confirmation = launchConfirmation(cycleName, participantCount);

  return (
    <>
      {children}
      <Button
        type="button"
        className="min-h-pms-touch rounded-pms-control"
        disabled={isPending}
        onClick={() => {
          if (onAsk()) setIsAsking(true);
        }}
      >
        Launch Cycle
      </Button>
      <ConfirmationDialog
        open={isAsking}
        {...confirmation}
        description={`${confirmation.description} The cycle is saved first. If it cannot launch, it stays a draft.`}
        onClose={() => setIsAsking(false)}
        onConfirm={() => {
          // A closing dialog keeps its button: one question gets one answer, or the cycle is saved twice.
          if (!isAsking) return;
          setIsAsking(false);
          onConfirm();
        }}
      />
    </>
  );
}
