import test from "node:test";
import assert from "node:assert/strict";
import { SLA_HOURS as serverHours } from "../server/src/config/constants.js";
import { SLA_HOURS, byDeadline, countByStatus, getDeadline, getJourney, needsConfirmation } from "../src/utils/journey.js";

const NOW = Date.parse("2026-01-10T12:00:00Z");
const inHours = (hours) => new Date(NOW + hours * 3600000).toISOString();
const issue = (changes = {}) => ({
  status: "Pending",
  createdAt: inHours(-30),
  slaDueAt: inHours(10),
  timeline: [{ status: "Pending", at: inHours(-30) }],
  ...changes,
});

const stages = (report) => getJourney(report).steps.filter((step) => step.isDone).map((step) => step.key);

test("a report moves through reported, assigned, fixed and confirmed", () => {
  assert.deepEqual(stages(issue()), ["reported"]);
  assert.deepEqual(stages(issue({ assignedTo: "Manoj" })), ["reported", "assigned"]);
  assert.deepEqual(stages(issue({ status: "In Progress" })), ["reported", "assigned"]);
  assert.deepEqual(stages(issue({ status: "Resolved" })), ["reported", "assigned", "fixed"]);
  const confirmed = issue({ status: "Resolved", citizenConfirmation: { confirmed: true } });
  assert.deepEqual(stages(confirmed), ["reported", "assigned", "fixed", "confirmed"]);
  assert.equal(getJourney(confirmed).stage, 3);
});

test("a reopened report goes back to waiting", () => {
  const reopened = issue({ citizenConfirmation: { confirmed: false, reopened: true } });
  assert.deepEqual(stages(reopened), ["reported"]);
  assert.equal(getJourney(reopened).isReopened, true);
});

test("a repair waits for the citizen until it is confirmed", () => {
  assert.equal(needsConfirmation(issue({ status: "Resolved" })), true);
  assert.equal(needsConfirmation(issue({ status: "Resolved", citizenConfirmation: { confirmed: true } })), false);
  assert.equal(needsConfirmation(issue()), false);
});

test("the deadline counts in hours, then in days, and never says zero", () => {
  const read = (hours) => {
    const { value, unit, isLate, isSoon } = getDeadline(issue({ slaDueAt: inHours(hours) }), NOW);
    return [value, unit, isLate, isSoon];
  };
  assert.deepEqual(read(10), [10, "hours", false, true]);
  assert.deepEqual(read(30), [30, "hours", false, false]);
  assert.deepEqual(read(0.1), [1, "hours", false, true]);
  assert.deepEqual(read(-0.1), [1, "hours", true, false]);
  assert.deepEqual(read(-96), [4, "days", true, false]);
  assert.equal(getDeadline(issue({ status: "Resolved" }), NOW), null);
});

test("late work comes first, and reports without a deadline last", () => {
  const order = [issue({ id: "c", slaDueAt: null }), issue({ id: "b" }), issue({ id: "a", slaDueAt: inHours(-5) })];
  assert.deepEqual(order.sort(byDeadline).map((entry) => entry.id), ["a", "b", "c"]);
});

test("counts by status", () => {
  const counts = countByStatus([
    issue({ slaDueAt: new Date(Date.now() - 3600000).toISOString() }),
    issue({ status: "In Progress", slaDueAt: new Date(Date.now() + 3600000).toISOString() }),
    issue({ status: "Resolved" }),
  ]);
  assert.deepEqual(counts, { total: 3, pending: 1, inProgress: 1, resolved: 1, overdue: 1 });
});

test("the app promises the same hours as the server", () => {
  assert.deepEqual(SLA_HOURS, serverHours);
});
