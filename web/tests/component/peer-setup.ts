import type { ReviewCycleOptionsDto } from "@pms/shared-types";
import { vi } from "vitest";

import type { PeerSetup } from "@/features/review-cycles/components/peer-assignment-dialog";

const employee = (employeeId: string, name: string, department: string, position: string | null, managerId: string | null = null) => ({
  employeeId,
  name,
  department,
  position,
  employeeCode: employeeId,
  managerId,
  managerName: null,
});

export const EMPLOYEES: ReviewCycleOptionsDto["employees"] = [
  employee("iging", "Iging DotTech", "Engineering", "Software Engineer", "boss"),
  employee("maria", "Maria Santos", "Design", "Product Designer"),
  employee("juan", "Juan Cruz", "Engineering", "Software Engineer"),
  employee("ana", "Ana Lim", "Sales", "Account Manager"),
  employee("leo", "Leo Tan", "Sales", null),
  employee("boss", "Ramon Reyes", "Engineering", "Engineering Manager"),
  employee("hr", "Lebron James", "People", "HR Officer"),
];

/** The peers of a cycle with Iging and Maria as reviewees, and Lebron as the HR administrator. */
export const peerSetup = (change: Partial<PeerSetup> = {}): PeerSetup => ({
  employees: EMPLOYEES,
  participantIds: ["iging", "maria"],
  choices: {},
  barredIds: ["hr"],
  minimum: "3",
  onChange: vi.fn(),
  onMinimumChange: vi.fn(),
  ...change,
});
