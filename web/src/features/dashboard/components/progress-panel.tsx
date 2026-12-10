import type { DashboardDto } from "@pms/shared-types";

import { CountUp } from "@/components/atoms/count-up";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Panel, PanelEmpty } from "@/features/dashboard/components/panel";
import { PROGRESS_LABELS, VIEW_COPY } from "@/features/dashboard/services/dashboard-copy";

/** The side panel: departments for HR, plan states for a manager, own parts for an employee. */
export function ProgressPanel({ view, rows }: { view: DashboardDto["view"]; rows: DashboardDto["progress"] }) {
  const { title, href, nothing } = VIEW_COPY[view].progress;

  return (
    <Panel title={title} href={href}>
      {view === "manager" && <p className="-mt-3 text-pms-label text-muted-foreground">All time</p>}
      {rows.length === 0 ? (
        <PanelEmpty message="No departments yet." />
      ) : (
        <ul className="flex flex-1 flex-col justify-around gap-4">
          {rows.map(({ key, done, total }) => {
            // `hasOwn`: a department may be named like a member of every object ("constructor").
            const label = Object.hasOwn(PROGRESS_LABELS, key) ? PROGRESS_LABELS[key] : key;
            const percent = total === 0 ? 0 : Math.round((done / total) * 100);
            return (
              <li key={key} className="grid gap-1.5">
                <p className="flex items-center gap-2 text-pms-label">
                  <span className="min-w-0 flex-1 font-semibold wrap-break-word">{label}</span>
                  {total === 0 ? (
                    <Badge variant="secondary">{nothing}</Badge>
                  ) : (
                    <>
                      {view === "hr" && <Badge variant="secondary">{`${done} of ${total}`}</Badge>}
                      <span className="font-semibold">
                        <CountUp value={percent} suffix="%" />
                      </span>
                    </>
                  )}
                </p>
                <Progress
                  value={percent}
                  aria-label={label}
                  className="**:data-[slot=progress-indicator]:bar-grow **:data-[slot=progress-track]:h-2"
                />
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
