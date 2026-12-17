import { MAX_CYCLE_PEERS } from "@pms/shared-types";

import { candidatesOf, peerStateOf, type PeerPerson } from "@/features/review-cycles/services/peer-candidates";

interface AutoAssignInput {
  participantIds: readonly string[];
  employees: readonly PeerPerson[];
  /** The peers of each participant, by participant. */
  choices: Readonly<Record<string, string[]>>;
  /** Who can never be a peer: the HR administrators and the HR evaluator. */
  barredIds: readonly string[];
  quota: number;
  /** A number from 0 up to, not at, 1. */
  random: () => number;
}

/** Takes `count` of the ids by the random source, without taking one twice. */
function drawn(ids: readonly string[], count: number, random: () => number): string[] {
  const left = [...ids];
  const picked: string[] = [];
  while (picked.length < count && left.length > 0) picked.push(...left.splice(Math.floor(random() * left.length), 1));
  return picked;
}

/**
 * Fills each reviewee up to the quota with random people who can be their peer. Every chosen peer
 * stays, so nothing is lost. With too few people, the reviewee gets all of them and stays short.
 */
export function autoAssignPeers({ participantIds, employees, choices, barredIds, quota, random }: AutoAssignInput): Record<string, string[]> {
  const next = { ...choices };
  for (const participantId of participantIds) {
    const chosen = choices[participantId] ?? [];
    const { count } = peerStateOf({ employees, participantId, chosen, barredIds, quota });
    const free = candidatesOf(employees, participantId, [], barredIds)
      .map((person) => person.employeeId)
      .filter((id) => !chosen.includes(id));
    const added = drawn(free, Math.min(quota - count, MAX_CYCLE_PEERS - chosen.length), random);
    if (added.length > 0) next[participantId] = [...chosen, ...added];
  }
  return next;
}
