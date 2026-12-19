export function StatusBadge({ status }) {
  const cls = String(status || "Pending").replace(/\s+/g, "");
  return <span className={`badge badge-${cls}`}>{status}</span>;
}

export function PriorityBadge({ priority }) {
  return <span className={`badge badge-${priority || "Medium"}`}>{priority}</span>;
}

export function SlaBadge({ issue }) {
  if (!issue || issue.status === "Resolved" || !issue.slaDueAt) return null;
  const dueMs = new Date(issue.slaDueAt).getTime();
  const diffHours = Math.round((dueMs - Date.now()) / 3600000);
  if (diffHours < 0) {
    return (
      <span className="badge badge-overdue" title={`SLA deadline: ${new Date(issue.slaDueAt).toLocaleString()}`}>
        ⏰ Overdue {Math.abs(diffHours)}h
      </span>
    );
  }
  const cls = diffHours <= 12 ? "badge-sla-soon" : "badge-sla-ok";
  return (
    <span className={`badge ${cls}`} title={`SLA deadline: ${new Date(issue.slaDueAt).toLocaleString()}`}>
      ⏱ {diffHours}h left
    </span>
  );
}
