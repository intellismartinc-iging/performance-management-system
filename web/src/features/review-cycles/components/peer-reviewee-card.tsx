"use client";

import { useEffect, useRef, useState } from "react";
import { MAX_CYCLE_PEERS, type ReviewCycleOptionsDto } from "@pms/shared-types";
import { InfoIcon, PlusIcon, UserPlusIcon, XIcon } from "lucide-react";

import { StatusBadge } from "@/components/atoms/status-badge";
import { SearchField } from "@/components/molecules/search-field";
import { Button } from "@/components/ui/button";
import { candidatesOf, peerStateOf, type PeerStatus } from "@/features/review-cycles/services/peer-candidates";

type Employee = ReviewCycleOptionsDto["employees"][number];

interface PeerRevieweeCardProps {
  reviewee: Employee;
  employees: readonly Employee[];
  /** The peers of this reviewee. */
  chosen: readonly string[];
  barredIds: readonly string[];
  quota: number | null;
  /** The panel with the people to choose from shows. */
  isOpen: boolean;
  onToggle: () => void;
  onChange: (chosen: string[]) => void;
}

const STATUS_TONES = { pending: "neutral", partial: "complete", met: "assigned" } as const satisfies Record<PeerStatus, string>;
const BUTTON_CLASS = "min-h-pms-touch rounded-pms-control";

const wordsOf = (person: Employee) => `${person.name} ${person.department} ${person.position ?? ""}`.toLowerCase();

/** One reviewee of the dialog: their peers, and the panel that adds one. */
export function PeerRevieweeCard({ reviewee, employees, chosen, barredIds, quota, isOpen, onToggle, onChange }: PeerRevieweeCardProps) {
  const [query, setQuery] = useState("");
  const cardRef = useRef<HTMLElement>(null);
  const wantsFocus = useRef(false);
  const { employeeId, name } = reviewee;
  const people = candidatesOf(employees, employeeId, chosen, barredIds);
  const peers = chosen.flatMap((id) => people.find((person) => person.employeeId === id) ?? []);
  const needle = query.trim().toLowerCase();
  const free = isOpen ? people.filter((person) => !chosen.includes(person.employeeId) && wordsOf(person).includes(needle)) : [];
  const { count, status } = peerStateOf({ employees, participantId: employeeId, chosen, barredIds, quota });
  const isFull = chosen.length >= MAX_CYCLE_PEERS;

  // A click here can take away the button that was clicked: the focus then stays in this card.
  useEffect(() => {
    if (!wantsFocus.current) return;
    wantsFocus.current = false;
    const card = cardRef.current;
    (card?.querySelector<HTMLElement>('input[type="search"]') ?? card?.querySelector<HTMLElement>("[data-peer-add]"))?.focus();
  });

  function toggle() {
    wantsFocus.current = true;
    setQuery("");
    onToggle();
  }

  function choose(next: string[]) {
    wantsFocus.current = true;
    onChange(next);
  }

  return (
    <section
      ref={cardRef}
      aria-label={name}
      className={`grid min-w-0 gap-3 rounded-pms-card border bg-card p-4 ${isOpen ? "border-primary" : "border-border"}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-pms-table font-semibold">{name}</h3>
          <p className="text-pms-label text-muted-foreground">{`${reviewee.position ?? "No position"} • ${reviewee.department}`}</p>
        </div>
        <StatusBadge label={count === 0 ? "0 Assigned (Pending)" : `${count} Assigned`} tone={STATUS_TONES[status]} />
      </div>

      {peers.length === 0 && !isOpen && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-pms-control bg-muted p-3">
          <p className="flex min-w-0 items-center gap-2 text-pms-label text-muted-foreground">
            <InfoIcon aria-hidden="true" className="size-4 shrink-0" />
            No peers assigned yet. Select peers manually or use auto-assign.
          </p>
          <Button type="button" variant="outline" className={BUTTON_CLASS} data-peer-add aria-expanded={false} onClick={toggle}>
            <UserPlusIcon aria-hidden="true" />
            Assign Peers
          </Button>
        </div>
      )}

      {peers.length > 0 && (
        <ul className="flex min-w-0 flex-wrap items-center gap-2">
          {peers.map((peer) => (
            <li key={peer.employeeId} className="flex min-w-0 items-center gap-1 rounded-pms-control border border-border bg-muted ps-3">
              <span className="min-w-0 text-pms-label">
                {peer.name} <span className="font-normal text-muted-foreground">({peer.department})</span>
                {peer.isBarred && <span className="text-destructive"> (cannot be a peer)</span>}
              </span>
              <Button
                type="button"
                variant="ghost"
                className="min-h-pms-touch min-w-pms-touch rounded-pms-control"
                aria-label={`Remove ${peer.name} as a peer of ${name}`}
                onClick={() => choose(chosen.filter((id) => id !== peer.employeeId))}
              >
                <XIcon aria-hidden="true" />
              </Button>
            </li>
          ))}
          <li>
            <Button type="button" variant="outline" className={`${BUTTON_CLASS} border-primary`} data-peer-add aria-expanded={isOpen} onClick={toggle}>
              <PlusIcon aria-hidden="true" />
              Add Peer
            </Button>
          </li>
        </ul>
      )}

      {isOpen && (
        <div className="grid min-w-0 gap-2 rounded-pms-control border border-border p-3">
          <SearchField label={`Search people for ${name}`} placeholder="Search" value={query} onChange={(event) => setQuery(event.currentTarget.value)} />
          {isFull && <p className="text-pms-label text-muted-foreground">{`A reviewee can have at most ${MAX_CYCLE_PEERS} peers.`}</p>}
          {free.length === 0 ? (
            <p className="text-pms-label text-muted-foreground">{needle ? "No one matches your search." : "No one else can be chosen."}</p>
          ) : (
            <ul className="grid max-h-64 min-w-0 gap-2 overflow-y-auto">
              {free.map((person) => (
                <li key={person.employeeId} className="flex min-w-0 items-center justify-between gap-2 rounded-pms-control bg-muted p-2 ps-3">
                  <span className="min-w-0">
                    <span className="block text-pms-label">{person.name}</span>
                    <span className="block text-pms-label font-normal text-muted-foreground">{`${person.department} • ${person.position ?? "No position"}`}</span>
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    className={`${BUTTON_CLASS} shrink-0 hover:bg-primary hover:text-primary-foreground focus-visible:bg-primary focus-visible:text-primary-foreground dark:hover:bg-primary`}
                    aria-label={`Assign ${person.name} as a peer of ${name}`}
                    disabled={isFull}
                    onClick={() => choose([...chosen, person.employeeId])}
                  >
                    <PlusIcon aria-hidden="true" />
                    Assign
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
