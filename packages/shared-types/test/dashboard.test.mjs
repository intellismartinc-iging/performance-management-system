import assert from "node:assert/strict";
import { test } from "node:test";

import * as shared from "../dist/index.js";

const guid = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, "0")}`;
const query = (value) => shared.dashboardQuerySchema.safeParse(value);

const action = {
  kind: "verify_goals",
  targetId: guid(1),
  cycleId: guid(2),
  cycleName: "Q4 Performance Review 2026",
  subjectName: "Maria Cruz",
  subjectCode: "EMP-0012",
  goalCount: 3,
  dueDate: "2026-12-11T17:00:00+08:00",
  isOpen: true,
};
const deadline = { kind: "goal_verification", cycleName: "Q4 Performance Review 2026", dueDate: "2026-12-11T17:00:00+08:00" };
const dashboard = {
  view: "manager",
  metrics: [
    { key: "assigned_assessments", value: 24 },
    { key: "pending_assessments", value: 10 },
    { key: "awaiting_verification", value: 8 },
    { key: "overdue_work", value: 0 },
  ],
  goalStatus: { draft: 1, submitted: 1, returned: 1, verified: 3 },
  reviewStatus: { not_started: 3, in_progress: 4, submitted: 5, completed: 4, locked: 2, overdue: 0 },
  progress: [{ key: "active", done: 1, total: 3 }],
  nextActions: [action],
  deadlines: [deadline],
};
const answer = (changes) => shared.dashboardDtoSchema.safeParse({ ...dashboard, ...changes });

test("a dashboard query takes two days in order, and the same day twice", () => {
  assert.equal(query({ from: "2026-10-01", to: "2026-12-31" }).success, true);
  assert.equal(query({ from: "2026-12-10", to: "2026-12-10" }).success, true);
});

test("a dashboard query refuses a reversed range at the end date", () => {
  const result = query({ from: "2026-12-31", to: "2026-10-01" });

  assert.deepEqual(result.error.issues.map((issue) => issue.path.join(".")), ["to"]);
});

test("a dashboard query refuses a missing day, a value that is not a day, and an unknown key", () => {
  for (const value of [{ from: "2026-10-01" }, { from: "10/01/2026", to: "2026-12-31" }, { from: "2026-10-01", to: "2026-12-31", company: "x" }]) {
    assert.equal(query(value).success, false, JSON.stringify(value));
  }
});

test("a dashboard answer holds four cards, the two charts, the side rows, and the two lists", () => {
  const result = answer({});

  assert.equal(result.success, true, JSON.stringify(result.error?.issues));
});

test("an action about no person has no name, code, goal count, or due date", () => {
  const setup = { ...action, kind: "cycle_setup", subjectName: null, subjectCode: null, goalCount: null, dueDate: null };

  assert.equal(answer({ nextActions: [setup] }).success, true);
});

test("a dashboard answer refuses a fifth card, a fourth action, a negative count, and an unknown view", () => {
  assert.equal(answer({ metrics: [...dashboard.metrics, dashboard.metrics[0]] }).success, false);
  assert.equal(answer({ nextActions: [action, action, action, action] }).success, false);
  assert.equal(answer({ deadlines: [deadline, deadline, deadline, deadline] }).success, false);
  assert.equal(answer({ goalStatus: { ...dashboard.goalStatus, draft: -1 } }).success, false);
  assert.equal(answer({ view: "admin" }).success, false);
});
