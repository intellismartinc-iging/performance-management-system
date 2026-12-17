export interface PeerPerson {
  employeeId: string;
  name: string;
  managerId: string | null;
}

/** Where a reviewee stands against the quota of peers. */
export type PeerStatus = "pending" | "partial" | "met";

interface PeerStateInput {
  employees: readonly PeerPerson[];
  participantId: string;
  chosen: readonly string[];
  /** HR administrators and the HR evaluator: they read the results. */
  barredIds: readonly string[];
  quota: number | null;
}

/**
 * The people to choose from. The manager of the participant and the barred people are left out
 * (D12), unless they are chosen already: HR then sees why and removes them.
 */
export function candidatesOf<T extends PeerPerson>(
  employees: readonly T[],
  participantId: string,
  chosen: readonly string[],
  barredIds: readonly string[],
): (T & { isBarred: boolean })[] {
  const managerId = employees.find((person) => person.employeeId === participantId)?.managerId;
  return employees
    .filter((person) => person.employeeId !== participantId)
    .map((person) => ({ ...person, isBarred: person.employeeId === managerId || barredIds.includes(person.employeeId) }))
    .filter((person) => !person.isBarred || chosen.includes(person.employeeId));
}

/** The quota of peers is the anonymity minimum (Res-008), or null while that is not from 2 to 10. */
export function quotaOf(minimum: string): number | null {
  return /^([2-9]|10)$/.test(minimum.trim()) ? Number(minimum) : null;
}

export function peerStatusOf(count: number, quota: number | null): PeerStatus {
  if (count === 0) return "pending";
  return quota !== null && count >= quota ? "met" : "partial";
}

/**
 * How many chosen peers of a reviewee can be one, and where that stands. A chosen person who
 * cannot be a peer keeps the reviewee from "met", because the launch refuses the cycle.
 */
export function peerStateOf({ employees, participantId, chosen, barredIds, quota }: PeerStateInput): { count: number; status: PeerStatus } {
  const known = candidatesOf(employees, participantId, chosen, barredIds).filter((person) => chosen.includes(person.employeeId));
  const count = known.filter((person) => !person.isBarred).length;
  const status = peerStatusOf(count, quota);
  return { count, status: status === "met" && count < known.length ? "partial" : status };
}

/** HR administrators and the chosen HR evaluator read the results, so none of them is a peer (D12). */
export function barredPeerIds(
  hrEvaluators: readonly { employeeId: string }[],
  stages: readonly { perspective: string; evaluatorId: string }[],
): string[] {
  const chosen = stages.flatMap((stage) => (stage.perspective === "hr" && stage.evaluatorId ? [stage.evaluatorId] : []));
  return [...hrEvaluators.map((person) => person.employeeId), ...chosen];
}

/** The reviewees who have enough peers for the launch. */
export function configuredReviewees<T extends PeerPerson>({
  reviewees,
  employees,
  choices,
  barredIds,
  quota,
}: {
  reviewees: readonly T[];
  employees: readonly PeerPerson[];
  choices: Readonly<Record<string, string[]>>;
  barredIds: readonly string[];
  quota: number | null;
}): T[] {
  return reviewees.filter(
    ({ employeeId }) => peerStateOf({ employees, participantId: employeeId, chosen: choices[employeeId] ?? [], barredIds, quota }).status === "met",
  );
}
