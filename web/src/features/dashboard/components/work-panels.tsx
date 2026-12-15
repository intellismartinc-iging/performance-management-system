import type { DashboardActionDto, DashboardDeadlineDto } from "@pms/shared-types";
import { differenceInCalendarDays, parse } from "date-fns";
import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { DASHBOARD_LIST_BODY_CLASS, DASHBOARD_LIST_CLASS, DASHBOARD_ROW_CLASS } from "@/features/dashboard/components/dashboard-layout";
import { PANEL_LINK_CLASS, Panel, PanelEmpty } from "@/features/dashboard/components/panel";
import { ACTION_TITLES, DEADLINE_TITLES, DEADLINES_TITLE, NEXT_ACTIONS_TITLE } from "@/features/dashboard/services/dashboard-copy";
import { WORKSPACE_TIME_ZONE, workspaceDay } from "@/utils/workspace-date";

const LONG_DATE = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: WORKSPACE_TIME_ZONE });

const dueText = (value: string) => `Due ${LONG_DATE.format(new Date(value))}`;
const dayAt = (day: string) => parse(day, "yyyy-MM-dd", new Date());

function daysText(dueDate: string, today: string): string {
  const days = differenceInCalendarDays(dayAt(workspaceDay(new Date(dueDate))), dayAt(today));
  if (days <= 0) return "Today";
  return days === 1 ? "Tomorrow" : `In ${days} days`;
}

/** Who and what the action is about: a person for staff work, else the cycle. */
function contextOf({ kind, subjectName, subjectCode, goalCount, cycleName }: DashboardActionDto): string {
  if (kind === "verify_goals") return [subjectName, subjectCode, `${goalCount ?? 0} submitted goals`].filter(Boolean).join(" · ");
  if (kind === "manager_assessment") return [subjectName, subjectCode, cycleName].filter(Boolean).join(" · ");
  return [cycleName, subjectName].filter(Boolean).join(" · ");
}

/** Every link opens a page that the role of the action may open. */
function linkOf({ kind, targetId, cycleId, isOpen }: DashboardActionDto) {
  if (!isOpen) return { label: "View Cycle", href: `/reviews?cycleId=${cycleId}` };
  if (kind === "cycle_setup") return { label: "Continue", href: `/review-cycles/${targetId}/edit` };
  const isReport = kind === "verify_goals" || kind === "goal_report";
  return { label: "Continue", href: `${isReport ? "/goals" : "/reviews"}/${targetId}` };
}

export function NextActionsPanel({ actions }: { actions: readonly DashboardActionDto[] }) {
  return (
    <Panel title={NEXT_ACTIONS_TITLE}>
      <div data-slot="work-list" className={DASHBOARD_LIST_BODY_CLASS}>
      {actions.length === 0 ? (
        <PanelEmpty message="You have no actions right now." />
      ) : (
        <ul className={DASHBOARD_LIST_CLASS}>
          {actions.map((action) => {
            const link = linkOf(action);
            return (
              <li key={`${action.kind}-${action.targetId}`} className={DASHBOARD_ROW_CLASS}>
                <div className="min-w-0">
                  <p className="text-pms-label font-semibold">{ACTION_TITLES[action.kind]}</p>
                  <p className="text-pms-label text-muted-foreground wrap-break-word">{contextOf(action)}</p>
                  <p className="text-pms-label text-muted-foreground">{action.dueDate ? dueText(action.dueDate) : "No due date"}</p>
                </div>
                <Link href={link.href} className={PANEL_LINK_CLASS}>
                  {link.label} <ArrowRightIcon aria-hidden="true" className="size-pms-icon-inline" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      </div>
    </Panel>
  );
}

export function DeadlinesPanel({ deadlines, today }: { deadlines: readonly DashboardDeadlineDto[]; today: string }) {
  return (
    <Panel title={DEADLINES_TITLE}>
      <div data-slot="work-list" className={DASHBOARD_LIST_BODY_CLASS}>
      {deadlines.length === 0 ? (
        <PanelEmpty message="No upcoming deadlines." />
      ) : (
        <ul className={DASHBOARD_LIST_CLASS}>
          {deadlines.map((deadline) => (
            <li key={`${deadline.kind}-${deadline.cycleName}-${deadline.dueDate}`} className={DASHBOARD_ROW_CLASS}>
              <div className="min-w-0">
                <p className="text-pms-label font-semibold">{DEADLINE_TITLES[deadline.kind]}</p>
                <p className="text-pms-label text-muted-foreground wrap-break-word">{deadline.cycleName}</p>
                <p className="text-pms-label text-muted-foreground">{dueText(deadline.dueDate)}</p>
              </div>
              <Badge className="shrink-0 bg-(--pms-review-complete-surface) text-(color:--pms-review-complete-ink)">
                {daysText(deadline.dueDate, today)}
              </Badge>
            </li>
          ))}
        </ul>
      )}
      </div>
    </Panel>
  );
}
