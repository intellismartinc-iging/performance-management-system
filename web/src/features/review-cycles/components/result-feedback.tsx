import type { ResultBehaviorDto } from "@pms/shared-types";
import { UsersIcon } from "lucide-react";
import type { ReactNode } from "react";

import { initialsOf } from "@/components/molecules/person-cell";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { EVALUATOR_TYPE_LABELS } from "@/constants/domain-labels";

type Entry = ResultBehaviorDto["feedback"][number];

const Muted = ({ children }: { children: ReactNode }) => <p className="text-pms-body text-(color:--pms-subtitle)">{children}</p>;

/** One writer: their answers in the order they were given. An anonymous group has no name. */
interface Writer {
  key: string;
  perspective: Entry["perspective"];
  name: string | null;
  entries: Entry[];
}

/** The answers grouped by who wrote them, so that each name stands once. */
function writersOf(feedback: readonly Entry[]): Writer[] {
  const writers = new Map<string, Writer>();
  for (const entry of feedback) {
    const key = `${entry.perspective}:${entry.evaluatorName ?? ""}`;
    const writer = writers.get(key) ?? { key, perspective: entry.perspective, name: entry.evaluatorName, entries: [] };
    writer.entries.push(entry);
    writers.set(key, writer);
  }
  return [...writers.values()];
}

/**
 * The written answers of a result. Each writer is a block: the person and the kind of review over
 * their answers, and over each answer the question, with the answer in a surface of its own.
 * A group of the minimum is withheld, and the page says so.
 */
export function ResultFeedback({ behavior }: { behavior: ResultBehaviorDto }) {
  const writers = writersOf(behavior.feedback);
  const withheld = behavior.assessments.filter((row) => row.isWithheld);
  return (
    <>
      {writers.length === 0 && withheld.length === 0 && <Muted>No written answer.</Muted>}
      {writers.length > 0 && (
        <ul className="grid gap-4">
          {writers.map((writer) => (
            <li key={writer.key} className="grid min-w-0 gap-3 rounded-pms-control border border-border p-4">
              <div className="flex min-w-0 items-center gap-2">
                <Avatar size="sm" aria-hidden="true">
                  <AvatarFallback className="bg-(--pms-review-complete-surface) font-semibold text-(color:--pms-review-complete-ink)">
                    {writer.name ? initialsOf(writer.name) : <UsersIcon aria-hidden="true" className="size-4" />}
                  </AvatarFallback>
                </Avatar>
                <div className="grid min-w-0">
                  <span className="text-pms-table font-semibold wrap-break-word">{writer.name ?? "Anonymous grouped feedback"}</span>
                  <span className="text-pms-label text-(color:--pms-subtitle)">{EVALUATOR_TYPE_LABELS[writer.perspective]}</span>
                </div>
              </div>
              <dl className="grid min-w-0 gap-3">
                {writer.entries.map((entry, index) => (
                  // An answer has no id of its own: the list never changes on this page.
                  <div key={index} className="grid min-w-0 gap-1">
                    <dt className="text-pms-label text-(color:--pms-subtitle)">{entry.prompt}</dt>
                    <dd className="max-w-pms-copy rounded-pms-control bg-muted/60 px-3 py-2 text-pms-body whitespace-pre-wrap wrap-break-word">
                      {entry.text}
                    </dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      )}
      {withheld.map((row) => (
        <Muted key={row.perspective}>{`${EVALUATOR_TYPE_LABELS[row.perspective]} feedback is withheld to protect anonymity.`}</Muted>
      ))}
    </>
  );
}
