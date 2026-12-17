"use client";

import type { CycleHistoryEntryDto, ReleaseResultsRequestDto, ResultRowDto, ReviewCycleDetailDto, ReviewCycleParticipantDto } from "@pms/shared-types";
import { TriangleAlertIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { ListingTabs } from "@/components/molecules/listing-tabs";
import { ConfirmationDialog } from "@/components/molecules/confirmation-dialog";
import { PinnedBody } from "@/components/molecules/pinned-body";
import { ReasonDialog } from "@/components/molecules/reason-dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { PINNED_STACK_CLASS } from "@/constants/pinned-layout";
import { CycleDetailsHeader } from "@/features/review-cycles/components/cycle-details-header";
import { CycleHistoryTab } from "@/features/review-cycles/components/cycle-history-tab";
import { CycleOverview } from "@/features/review-cycles/components/cycle-overview";
import { CycleParticipantsTab } from "@/features/review-cycles/components/cycle-participants-tab";
import { CycleProgressTab, type ReopenTarget } from "@/features/review-cycles/components/cycle-progress-tab";
import { CycleResultsTab, type CycleResultsTabProps } from "@/features/review-cycles/components/cycle-results-tab";
import { CycleSummaryCard } from "@/features/review-cycles/components/cycle-summary-card";
import { ExtendDeadlinesDialog, type ExtensionInput } from "@/features/review-cycles/components/extend-deadlines-dialog";
import { describeReopening, isOpenToChanges } from "@/features/review-cycles/services/cycle-changes";
import { formatWorkspaceDate } from "@/utils/workspace-date";

const LIST_PATH = "/review-cycles";
const TABS = [
  { value: "overview", label: "Overview" },
  // The address keeps its old value, so links to it still work.
  { value: "participants", label: "Reviewees" },
  { value: "progress", label: "Progress" },
  { value: "results", label: "Results" },
  { value: "history", label: "History" },
] as const;
type Tab = (typeof TABS)[number]["value"];

/** A draft is cancelled from the wizard. A completed or cancelled cycle is final. */
const CANCELLABLE: readonly ReviewCycleDetailDto["state"][] = ["scheduled", "active"];
const ACTION_CLASS = "min-h-pms-touch rounded-pms-control";

interface TabBodyProps {
  tab: Tab;
  cycle: ReviewCycleDetailDto;
  participants: readonly ReviewCycleParticipantDto[];
  onReopen?: (target: ReopenTarget) => void;
  results: Omit<CycleResultsTabProps, "cycle">;
  history: readonly CycleHistoryEntryDto[] | null;
  templateNames: Readonly<Record<string, string>> | null;
}

function TabBody({ tab, cycle, participants, onReopen, results, history, templateNames }: TabBodyProps) {
  switch (tab) {
    case "overview":
      return <CycleOverview cycle={cycle} participants={participants} />;
    case "participants":
      return (
        <CycleParticipantsTab
          participants={participants}
          templates={cycle.participants}
          templateNames={templateNames}
          listKey={`participants:${cycle.cycleId}`}
        />
      );
    case "progress":
      return <CycleProgressTab cycle={cycle} participants={participants} onReopen={onReopen} listKey={`progress:${cycle.cycleId}`} />;
    case "results":
      return <CycleResultsTab cycle={cycle} {...results} />;
    case "history":
      return <CycleHistoryTab entries={history} />;
  }
}

/** When a scheduled cycle starts, and what would keep it from starting (PRD Cyc-008). */
function ScheduleNotice({ activationDate, problems }: { activationDate: string | null; problems: readonly string[] }) {
  return (
    <>
      <p className="text-pms-body">{`Starts on ${formatWorkspaceDate(activationDate)}.`}</p>
      {problems.length > 0 && (
        <Alert variant="destructive" role="alert">
          <TriangleAlertIcon aria-hidden="true" />
          <AlertTitle>This cycle cannot activate yet</AlertTitle>
          <AlertDescription>
            <ul>
              {problems.map((problem) => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
            <p>Return it to draft to repair it.</p>
          </AlertDescription>
        </Alert>
      )}
    </>
  );
}

export interface CycleDetailsProps {
  cycle: ReviewCycleDetailDto;
  participants: readonly ReviewCycleParticipantDto[];
  /** The calendar day in Manila, read on the server. */
  today: string;
  /** The names of the templates by id, or null when they could not be read. Read for the Reviewees tab. */
  templateNames: Readonly<Record<string, string>> | null;
  /** The tab of the address. An unknown one opens the overview. */
  tab: string;
  onCancel: (input: { reason: string }) => Promise<{ message: string }>;
  onExtend: (input: ExtensionInput) => Promise<{ message: string }>;
  onReopen: (input: { assignmentId: string; reason: string }) => Promise<{ message: string }>;
  /** The recorded changes, read for the History tab only. Null when they could not be read. */
  history?: readonly CycleHistoryEntryDto[] | null;
  /** The finalized results: empty before finalization. */
  results: readonly ResultRowDto[];
  onFinalize: () => Promise<{ message: string }>;
  onRelease: (readers: ReleaseResultsRequestDto) => Promise<{ message: string }>;
  onUnschedule: () => Promise<{ message: string }>;
  /** What readiness finds in a scheduled cycle: it activates only without any. */
  problems: readonly string[];
}

/** One launched or finished cycle: its header, and its tabs. The tab lives in the address. */
export function CycleDetails(props: CycleDetailsProps) {
  const { history = [], cycle, participants, today, templateNames, tab, results, problems, onCancel, onExtend, onReopen, onFinalize, onRelease, onUnschedule } =
    props;
  const [isReturning, setIsReturning] = useState(false);
  const router = useRouter();
  const [isCancelling, setIsCancelling] = useState(false);
  const [isExtending, setIsExtending] = useState(false);
  const [reopening, setReopening] = useState<ReopenTarget | null>(null);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  const shown = TABS.find((item) => item.value === tab)?.value ?? "overview";

  const isOpen = isOpenToChanges(cycle);

  /** A change of the header or a row: a refusal shows above the cycle. */
  function run(change: () => Promise<{ message: string }>) {
    setMessage("");
    startTransition(async () => setMessage((await change()).message));
  }

  function cancel(reason: string) {
    setIsCancelling(false);
    // A success redirects, so a result here is always a refusal.
    run(() => onCancel({ reason }));
  }

  function reopen(reason: string) {
    if (!reopening) return;
    const { assignmentId } = reopening;
    setReopening(null);
    run(() => onReopen({ assignmentId, reason }));
  }

  const actions = (
    <>
      {cycle.state === "scheduled" && (
        <Button type="button" variant="outline" className={ACTION_CLASS} disabled={isPending} onClick={() => setIsReturning(true)}>
          Back to Draft
        </Button>
      )}
      {isOpen && (
        <Button type="button" variant="outline" className={ACTION_CLASS} disabled={isPending} onClick={() => setIsExtending(true)}>
          Extend Deadlines
        </Button>
      )}
      {CANCELLABLE.includes(cycle.state) && (
        <Button type="button" variant="outline" className={ACTION_CLASS} disabled={isPending} onClick={() => setIsCancelling(true)}>
          Cancel Cycle
        </Button>
      )}
    </>
  );

  return (
    <div className="fade-reveal grid w-full min-w-0 content-start pinned:flex pinned:h-full pinned:flex-col">
      <CycleDetailsHeader actions={CANCELLABLE.includes(cycle.state) || isOpen ? actions : undefined} />
      <div className={`min-w-0 px-pms-gutter pb-pms-section pinned:pb-0 ${PINNED_STACK_CLASS}`}>
        {/* As the wizard: on a tall screen the card and the tabs stay, and the tab scrolls. */}
        <PinnedBody label="Cycle details" resetKey={shown} className="grid content-start gap-4 tall:flex tall:flex-col tall:overflow-hidden tall:pb-0">
          <div className="grid min-w-0 gap-4 pt-4 tall:shrink-0">
            {message && (
              <Alert variant="destructive" role="alert">
                <TriangleAlertIcon aria-hidden="true" />
                <AlertDescription>{message}</AlertDescription>
              </Alert>
            )}
            <CycleSummaryCard cycle={cycle} participants={participants} today={today} />
            {cycle.state === "scheduled" && <ScheduleNotice activationDate={cycle.activationDate} problems={problems} />}
            <ListingTabs
              label="Cycle sections"
              tabs={TABS}
              value={shown}
              onChange={(next) => router.replace(`${LIST_PATH}/${cycle.cycleId}?tab=${next}`, { scroll: false })}
            />
          </div>
          <div key={shown} data-slot="pinned-body" className="min-w-0 tall:relative tall:min-h-0 tall:flex-1 tall:overflow-y-auto tall:pb-6">
            <TabBody
              tab={shown}
              cycle={cycle}
              participants={participants}
              templateNames={templateNames}
              onReopen={isOpen && !isPending ? setReopening : undefined}
              history={history}
              results={{ results, isPending, onFinalize: () => run(onFinalize), onRelease: (readers) => run(() => onRelease(readers)) }}
            />
          </div>
        </PinnedBody>
      </div>
      <ConfirmationDialog
        open={isReturning}
        title="Return this cycle to draft?"
        description="It won't start automatically anymore. Make your changes, then launch or schedule it again."
        confirmLabel="Back to Draft"
        onClose={() => setIsReturning(false)}
        onConfirm={() => {
          setIsReturning(false);
          run(onUnschedule);
        }}
      />
      <ExtendDeadlinesDialog open={isExtending} cycle={cycle} onClose={() => setIsExtending(false)} onSubmit={onExtend} />
      <ReasonDialog
        open={reopening !== null}
        title="Reopen this review?"
        description={reopening ? describeReopening(reopening.person, reopening.assignmentId) : ""}
        confirmLabel="Reopen Review"
        onClose={() => setReopening(null)}
        onConfirm={reopen}
      />
      <ReasonDialog
        open={isCancelling}
        title="Cancel this cycle?"
        description="No one can add work to this cycle, and no results will be released. It stays on record. This can't be undone."
        confirmLabel="Cancel Cycle"
        cancelLabel="Go Back"
        onClose={() => setIsCancelling(false)}
        onConfirm={cancel}
      />
    </div>
  );
}
