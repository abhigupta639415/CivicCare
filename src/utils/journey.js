// What a report has been through, and how long is left to fix it.
// Everything here is worked out from the issue itself, so every screen tells the same story.

/** Hours allowed for a fix. Same values as server/src/config/constants.js. */
export const SLA_HOURS = { Critical: 24, High: 48, Medium: 96, Low: 168 };

export const STAGES = ["reported", "assigned", "fixed", "confirmed"];

const isClosed = (issue) => issue?.status === "Resolved";

/** The stages of a report, each with who and when if we know it. */
export function getJourney(issue) {
  const timeline = issue?.timeline || [];
  const last = (test) => [...timeline].reverse().find(test);
  const isConfirmed = isClosed(issue) && Boolean(issue?.citizenConfirmation?.confirmed);
  const isAssigned = Boolean(issue?.assignedTo) || issue?.status !== "Pending";

  const done = {
    reported: true,
    assigned: isAssigned,
    fixed: isClosed(issue),
    confirmed: isConfirmed,
  };
  const at = {
    reported: issue?.createdAt || timeline[0]?.at || null,
    assigned: isAssigned ? timeline.find((e) => e.status === "In Progress")?.at || null : null,
    fixed: isClosed(issue)
      ? issue.resolutionProof?.resolvedAt || last((e) => e.status === "Resolved")?.at || issue.updatedAt || null
      : null,
    confirmed: isConfirmed ? issue.citizenConfirmation?.respondedAt || last(() => true)?.at || null : null,
  };

  return {
    steps: STAGES.map((key) => ({ key, isDone: done[key], at: at[key] })),
    stage: STAGES.reduce((reached, key, index) => (done[key] ? index : reached), 0),
    isReopened: !isClosed(issue) && Boolean(issue?.citizenConfirmation?.reopened),
  };
}

/** Time left before the fix is due, or since: in hours under two days, in days after that. */
export function getDeadline(issue, now = Date.now()) {
  if (!issue?.slaDueAt || isClosed(issue)) return null;
  const left = new Date(issue.slaDueAt).getTime() - now;
  // Never "0 hours": inside the last hour, or just past it, it says one.
  const size = Math.max(1, Math.round(Math.abs(left) / 3600000));
  const inDays = size >= 48;
  return {
    isLate: left < 0,
    isSoon: left >= 0 && size <= 12,
    value: inDays ? Math.floor(size / 24) : size,
    unit: inDays ? "days" : "hours",
  };
}

/** Late work first, then whatever is due next. */
export function byDeadline(a, b) {
  const due = (issue) => (issue.slaDueAt ? new Date(issue.slaDueAt).getTime() : Infinity);
  return due(a) - due(b);
}

/** Fixed work that is still waiting for the citizen to say whether it holds. */
export function needsConfirmation(issue) {
  return isClosed(issue) && !issue.citizenConfirmation?.confirmed;
}

export function countByStatus(issues = []) {
  const count = (test) => issues.filter(test).length;
  return {
    total: issues.length,
    pending: count((i) => i.status === "Pending"),
    inProgress: count((i) => i.status === "In Progress" || i.status === "Assigned"),
    resolved: count(isClosed),
    overdue: count((i) => getDeadline(i)?.isLate),
  };
}

export function getAddress(issue) {
  if (typeof issue?.location === "string") return issue.location;
  return issue?.location?.address || issue?.locationText || "";
}

export function getPosition(issue) {
  const lat = issue?.location?.lat ?? issue?.lat;
  const lng = issue?.location?.lng ?? issue?.lng;
  return typeof lat === "number" && typeof lng === "number" ? [lat, lng] : null;
}

export function getVotes(issue) {
  return issue?.upvoteCount ?? issue?.upvotes?.length ?? 0;
}
