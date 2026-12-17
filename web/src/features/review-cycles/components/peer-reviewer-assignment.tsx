"use client";

import { initialsOf } from "@/components/molecules/person-cell";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PeerAssignmentDialog, revieweesOf, type PeerSetup } from "@/features/review-cycles/components/peer-assignment-dialog";
import { autoAssignPeers } from "@/features/review-cycles/services/auto-assign-peers";
import { configuredReviewees, quotaOf } from "@/features/review-cycles/services/peer-candidates";

/** How many configured reviewees the block shows by their initials. */
const SHOWN_INITIALS = 4;

/** The minimum below which an anonymous result shows nothing (Res-008). Also the quota of peers. */
export function AnonymityMinimumField({ peers, error }: { peers: PeerSetup; error?: string }) {
  return (
    <Field className="max-w-48" data-invalid={Boolean(error)}>
      <FieldLabel htmlFor="anonymity-minimum" className="text-pms-label">
        Anonymity Minimum
      </FieldLabel>
      <Input
        id="anonymity-minimum"
        type="number"
        min={2}
        max={10}
        className="min-h-pms-touch rounded-pms-control bg-card"
        value={peers.minimum}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "anonymity-minimum-note anonymity-minimum-error" : "anonymity-minimum-note"}
        onChange={(event) => peers.onMinimumChange(event.target.value)}
      />
      <FieldDescription id="anonymity-minimum-note">From 2 to 10. A smaller group shows no result.</FieldDescription>
      <FieldError id="anonymity-minimum-error">{error}</FieldError>
    </Field>
  );
}

/** The peers of the cycle in short: how many reviewees have enough, and the two ways to add them. */
export function PeerReviewerAssignment({ peers, minimumError }: { peers: PeerSetup; minimumError?: string }) {
  const { employees, barredIds, choices } = peers;
  const quota = quotaOf(peers.minimum);
  const reviewees = revieweesOf(peers);
  const configured = configuredReviewees({ reviewees, employees, choices, barredIds, quota });
  const pending = reviewees.length - configured.length;
  const noun = reviewees.length === 1 ? "reviewee" : "reviewees";

  function autoAssign() {
    if (quota === null) return;
    peers.onChange(autoAssignPeers({ participantIds: peers.participantIds, employees, choices, barredIds, quota, random: Math.random }));
  }

  function summary() {
    if (reviewees.length === 0) return "Select reviewees in Step 2 first.";
    if (quota === null) return "Set the anonymity minimum to count the configured reviewees.";
    return (
      <>
        {`${configured.length} of ${reviewees.length} ${noun} configured`}
        {pending > 0 && <span className="text-muted-foreground">{` (${pending} pending assignment)`}</span>}
      </>
    );
  }

  return (
    <div className="grid min-w-0 gap-3 rounded-pms-control border border-border bg-muted p-4">
      <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
        <div className="grid min-w-0 gap-1">
          <h5 className="text-pms-table font-semibold">Peer Reviewer Assignment</h5>
          {reviewees.length > 0 && (
            <p className="text-pms-label font-normal text-muted-foreground">
              {reviewees.length === 1
                ? "Assign specific peer reviewers to the selected reviewee from Step 2."
                : `Assign specific peer reviewers to each of the ${reviewees.length} selected reviewees from Step 2.`}
            </p>
          )}
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {configured.length > 0 && (
              <span aria-hidden="true" className="flex -space-x-1">
                {configured.slice(0, SHOWN_INITIALS).map((reviewee) => (
                  <Avatar key={reviewee.employeeId} size="sm">
                    <AvatarFallback>{initialsOf(reviewee.name)}</AvatarFallback>
                  </Avatar>
                ))}
                {configured.length > SHOWN_INITIALS && (
                  <Avatar size="sm">
                    <AvatarFallback>{`+${configured.length - SHOWN_INITIALS}`}</AvatarFallback>
                  </Avatar>
                )}
              </span>
            )}
            {/* The dot wraps with its words, never alone at the end of the initials. */}
            <span className="flex min-w-0 items-center gap-2">
              <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${configured.length > 0 ? "bg-(--pms-review-assigned-accent)" : "bg-(--pms-review-neutral-accent)"}`} />
              <p role="status" className="min-w-0 text-pms-label tabular-nums">
                {summary()}
              </p>
            </span>
          </div>
        </div>
        <div className="grid min-w-0 justify-items-start gap-1 sm:justify-items-end">
          <PeerAssignmentDialog peers={peers} />
          <Button
            type="button"
            variant="link"
            className="min-h-pms-touch px-0 underline"
            disabled={quota === null || reviewees.length === 0}
            onClick={autoAssign}
          >
            Auto-assign random peers
          </Button>
        </div>
      </div>
      <AnonymityMinimumField peers={peers} error={minimumError} />
    </div>
  );
}
