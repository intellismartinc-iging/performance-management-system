import type { ReviewCycleDetailDto, ReviewCycleParticipantDto } from "@pms/shared-types";
import { CalendarClockIcon, CalendarIcon, InfoIcon, LayersIcon, UsersIcon } from "lucide-react";

import { StatusBadge } from "@/components/atoms/status-badge";
import { Progress } from "@/components/ui/progress";
import { CYCLE_STATUS_LABELS, CYCLE_STATUS_TONES, REVIEW_TYPE_LABELS } from "@/constants/domain-labels";
import { daysRemainingWords, submissionOf } from "@/features/review-cycles/services/cycle-summary";
import { formatPeriod } from "@/utils/workspace-date";

interface CycleSummaryCardProps {
  cycle: ReviewCycleDetailDto;
  participants: readonly ReviewCycleParticipantDto[];
  /** The calendar day in Manila, read on the server. */
  today: string;
}

const FACT_CLASS = "flex min-w-0 items-center gap-1.5";
const ICON_CLASS = "size-4 shrink-0";

/** Submissions of all assessments, or why there is none to show. */
function Submission({ cycle, participants }: Omit<CycleSummaryCardProps, "today">) {
  const submission = submissionOf(participants);
  if (!submission) {
    return (
      <p className="text-pms-body text-muted-foreground">
        {cycle.state === "cancelled" ? "No assessments were made." : "Assessments open when the cycle launches."}
      </p>
    );
  }
  const { submitted, total, percent } = submission;
  return (
    <>
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3">
        <p className="text-pms-body tabular-nums">{`${submitted} of ${total} assessments submitted`}</p>
        <span className="text-pms-section-title tabular-nums text-(color:--pms-link)">{`${percent.toFixed(1)}%`}</span>
      </div>
      <Progress value={percent} aria-label="Assessments submitted" className="[&_[data-slot=progress-track]]:h-2.5" />
      <p className="flex items-center gap-1.5 text-pms-label font-normal text-muted-foreground">
        <InfoIcon aria-hidden="true" className={ICON_CLASS} />
        Submission progress across all employees
      </p>
    </>
  );
}

/** What a cycle is and how far it has come: the card over its tabs. */
export function CycleSummaryCard({ cycle, participants, today }: CycleSummaryCardProps) {
  const days = daysRemainingWords(cycle, today);
  const facts = [
    { icon: LayersIcon, words: REVIEW_TYPE_LABELS[cycle.reviewType] },
    { icon: CalendarIcon, words: formatPeriod(cycle.evaluationStart, cycle.evaluationEnd) },
    { icon: UsersIcon, words: participants.length === 1 ? "1 Reviewee" : `${participants.length} Reviewees` },
    ...(days ? [{ icon: CalendarClockIcon, words: days }] : []),
  ];

  return (
    <section
      aria-label="Cycle summary"
      className="flex min-w-0 flex-wrap items-center justify-between gap-4 rounded-pms-card border border-border bg-card p-4 md:p-5"
    >
      {/* The facts wrap before the progress drops under them. */}
      <div className="grid min-w-0 flex-1 basis-80 gap-2">
        <h2 className="text-pms-page-title wrap-break-word">{cycle.name}</h2>
        <ul className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 text-pms-body text-muted-foreground">
          {facts.map(({ icon: Icon, words }) => (
            <li key={words} className={FACT_CLASS}>
              <Icon aria-hidden="true" className={ICON_CLASS} />
              {words}
            </li>
          ))}
          <li>
            <StatusBadge label={CYCLE_STATUS_LABELS[cycle.state]} tone={CYCLE_STATUS_TONES[cycle.state]} />
          </li>
        </ul>
      </div>
      <div className="grid w-full min-w-0 gap-1.5 md:w-96">
        <Submission cycle={cycle} participants={participants} />
      </div>
    </section>
  );
}
