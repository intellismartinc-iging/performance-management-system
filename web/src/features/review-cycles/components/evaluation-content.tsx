import type { CycleDraft, StageKind } from "@/features/review-cycles/services/cycle-draft";
import { contentOf, STAGE_WORDS } from "@/features/review-cycles/services/stage-content";

/** What a stage answers, as chips. */
export function EvaluationContent({ kind, draft }: { kind: StageKind; draft: CycleDraft }) {
  const content = contentOf(kind, draft);
  const isAnonymous = kind === "peer" || kind === "upward";
  return (
    <div className="grid min-w-0 content-start gap-2">
      <p className="text-pms-label">Evaluation Content</p>
      {content.length === 0 ? (
        <p className="text-pms-body text-muted-foreground">
          {isAnonymous ? "Behavioral Performance is not chosen, so this stage has nothing to assess." : "No component is chosen in Step 3."}
        </p>
      ) : (
        <ul aria-label={`Evaluation Content of ${STAGE_WORDS[kind].title}`} className="flex min-w-0 flex-wrap gap-2">
          {content.map((name) => (
            <li key={name} className="rounded-pms-control border border-border bg-muted px-3 py-1.5 text-pms-label font-normal">
              {name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
