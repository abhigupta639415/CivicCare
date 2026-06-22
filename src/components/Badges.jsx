export function StatusBadge({ status }) {
  const cls = status.replace(/\s+/g, "");
  return <span className={`badge badge-${cls}`}>{status}</span>;
}

export function PriorityBadge({ priority }) {
  return <span className={`badge badge-${priority}`}>{priority}</span>;
}
