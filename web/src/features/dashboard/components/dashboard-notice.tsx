import { TriangleAlertIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export type DashboardNoticeKind = "signed_out" | "forbidden" | "not_found" | "unavailable";

/** A 403 here means that no company is linked to the account. A raw error never reaches this text. */
const NOTICES = {
  signed_out: { title: "Session ended", description: "Log in again to see your dashboard." },
  forbidden: {
    title: "No company on your account",
    description: "Your account is not linked to a company, so it has no dashboard to show. Ask your HR administrator to link it.",
  },
  unavailable: {
    title: "The dashboard is unavailable",
    description: "We could not load your dashboard. Reload the page, or try again in a few minutes.",
  },
} as const;

/** A failed read is not an empty dashboard: it shows no card and no zero. */
export function DashboardNotice({ kind }: { kind: DashboardNoticeKind }) {
  const { title, description } = NOTICES[kind === "not_found" ? "unavailable" : kind];
  return (
    <Alert variant="destructive" role="alert">
      <TriangleAlertIcon aria-hidden="true" />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{description}</AlertDescription>
    </Alert>
  );
}
