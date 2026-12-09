"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useWorkspaceRole } from "@/hooks/use-workspace-role";
import type { WorkspaceRole } from "@/types/role";

/**
 * The place of a header button that only some roles have, while it loads. The role gives the shape,
 * never an access: the button itself still checks the account.
 */
export function HeaderActionSkeleton({ roles, width }: { roles: readonly WorkspaceRole[]; width: string }) {
  const role = useWorkspaceRole();
  if (!role || !roles.includes(role)) return null;
  return <Skeleton aria-hidden="true" data-slot="skeleton-action" className={`h-pms-touch rounded-pms-control ${width}`} />;
}
