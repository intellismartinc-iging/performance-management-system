"use client";

import { useRef, useState } from "react";
import type { ReviewCycleOptionsDto } from "@pms/shared-types";
import { ChevronRightIcon, UserPlusIcon, XIcon } from "lucide-react";

import { FILTER_ALL, FilterBar } from "@/components/molecules/filter-bar";
import {
  DIALOG_BOX_CLASS,
  DIALOG_CLOSE_CLASS,
  DIALOG_FOOTER_CLASS,
  DIALOG_HEAD_CLASS,
  DIALOG_TITLE_CLASS,
} from "@/components/molecules/dialog-layout";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PeerRevieweeCard } from "@/features/review-cycles/components/peer-reviewee-card";
import { quotaOf } from "@/features/review-cycles/services/peer-candidates";

type Employee = ReviewCycleOptionsDto["employees"][number];

/** What the peer choices of step 4 read and change. */
export interface PeerSetup {
  /** The active employees of the company. */
  employees: ReviewCycleOptionsDto["employees"];
  participantIds: readonly string[];
  /** The peers of each participant, by participant. */
  choices: Readonly<Record<string, string[]>>;
  /** HR administrators and the HR evaluator: they read the results, so they are never peers. */
  barredIds: readonly string[];
  /** The anonymity minimum as typed. It is the quota of peers. */
  minimum: string;
  onChange: (choices: Record<string, string[]>) => void;
  onMinimumChange: (minimum: string) => void;
}

/** The selected participants as employees, in the order they were chosen. */
export function revieweesOf({ employees, participantIds }: PeerSetup): Employee[] {
  return participantIds.flatMap((id) => employees.find((person) => person.employeeId === id) ?? []);
}

const FILTERS = [
  { id: "department", label: "Department", allLabel: "All Departments" },
  { id: "position", label: "Position", allLabel: "All Positions" },
] as const;
const NO_FILTERS = { department: FILTER_ALL, position: FILTER_ALL };

/** Who the peers of each reviewee are. A choice goes into the draft at once, so Close only closes. */
export function PeerAssignmentDialog({ peers }: { peers: PeerSetup }) {
  const [search, setSearch] = useState("");
  const [chosenFilters, setChosenFilters] = useState<Record<(typeof FILTERS)[number]["id"], string>>(NO_FILTERS);
  const [openId, setOpenId] = useState<string | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const quota = quotaOf(peers.minimum);
  const reviewees = revieweesOf(peers);
  const needle = search.trim().toLowerCase();
  const shown = reviewees.filter(
    (reviewee) =>
      reviewee.name.toLowerCase().includes(needle) &&
      FILTERS.every(({ id }) => chosenFilters[id] === FILTER_ALL || reviewee[id] === chosenFilters[id]),
  );
  const filters = FILTERS.map((filter) => ({
    ...filter,
    value: chosenFilters[filter.id],
    options: [...new Set(reviewees.flatMap((reviewee) => reviewee[filter.id] ?? []))].sort().map((value) => ({ value, label: value })),
    onChange: (value: string) => setChosenFilters((current) => ({ ...current, [filter.id]: value })),
  }));

  function reset() {
    setSearch("");
    setChosenFilters(NO_FILTERS);
    setOpenId(null);
  }

  return (
    <Dialog
      onOpenChange={(isOpen) => {
        if (!isOpen) reset();
      }}
    >
      <DialogTrigger
        disabled={reviewees.length === 0}
        render={<Button type="button" variant="outline" className="min-h-pms-touch rounded-pms-control border-primary" />}
      >
        <UserPlusIcon aria-hidden="true" />
        Assign Peers per Employee
        <ChevronRightIcon aria-hidden="true" />
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        initialFocus={() => bodyRef.current?.querySelector<HTMLElement>('input[type="search"]') ?? true}
        className={`${DIALOG_BOX_CLASS} max-h-[90dvh] grid-rows-[auto_minmax(0,1fr)_auto] sm:max-w-3xl`}
      >
        <div data-slot="dialog-head" className={DIALOG_HEAD_CLASS}>
          <div className="min-w-0 py-2">
            <DialogTitle className={`${DIALOG_TITLE_CLASS} leading-snug`}>Assign Peers per Employee</DialogTitle>
            <DialogDescription className="text-pms-label text-muted-foreground">
              Assign specific peer reviewers to each employee selected for this evaluation cycle.{" "}
              {quota === null ? "Set the anonymity minimum to see the target quota." : `Default target quota is ${quota} peers per employee.`}
            </DialogDescription>
          </div>
          <DialogClose render={<Button type="button" variant="ghost" size="icon" aria-label="Close dialog" className={DIALOG_CLOSE_CLASS} />}>
            <XIcon aria-hidden="true" />
          </DialogClose>
        </div>
        <div ref={bodyRef} className="grid min-h-0 min-w-0 content-start gap-3 overflow-y-auto p-5">
          <FilterBar searchLabel="Search reviewees" searchValue={search} onSearchChange={setSearch} filters={filters} />
          {shown.length === 0 && <p className="text-pms-body text-muted-foreground">No reviewees match your filters.</p>}
          {shown.map((reviewee) => (
            <PeerRevieweeCard
              key={reviewee.employeeId}
              reviewee={reviewee}
              employees={peers.employees}
              chosen={peers.choices[reviewee.employeeId] ?? []}
              barredIds={peers.barredIds}
              quota={quota}
              isOpen={openId === reviewee.employeeId}
              onToggle={() => setOpenId((current) => (current === reviewee.employeeId ? null : reviewee.employeeId))}
              onChange={(chosen) => peers.onChange({ ...peers.choices, [reviewee.employeeId]: chosen })}
            />
          ))}
        </div>
        <DialogFooter className={`${DIALOG_FOOTER_CLASS} flex-row justify-end`}>
          <DialogClose render={<Button type="button" variant="outline" className="min-h-pms-touch rounded-pms-control" />}>Close</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
