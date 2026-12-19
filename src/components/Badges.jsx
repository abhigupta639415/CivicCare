import { useTranslation } from "react-i18next";

const STATUS_META = {
  Pending: { cls: "status-pending", icon: "◷" },
  "In Progress": { cls: "status-progress", icon: "↻" },
  Resolved: { cls: "status-resolved", icon: "✓" },
  Rejected: { cls: "status-danger", icon: "✕" },
  Overdue: { cls: "status-danger", icon: "!" },
};

const PRIORITY_META = {
  Critical: { cls: "priority-critical", icon: "▲!" },
  High: { cls: "priority-high", icon: "▲" },
  Medium: { cls: "priority-medium", icon: "◆" },
  Low: { cls: "priority-low", icon: "●" },
};

export function StatusBadge({ status }) {
  const { t } = useTranslation();
  const meta = STATUS_META[status] || STATUS_META.Pending;
  return (
    <span className={`badge ${meta.cls}`}>
      <span aria-hidden="true">{meta.icon}</span>
      <span>{t(`status.${status}`, status)}</span>
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const { t } = useTranslation();
  const meta = PRIORITY_META[priority] || PRIORITY_META.Medium;
  return (
    <span className={`badge ${meta.cls}`}>
      <span aria-hidden="true">{meta.icon}</span>
      <span>{t(`priority.${priority}`, priority)}</span>
    </span>
  );
}

export function SlaBadge({ issue }) {
  if (!issue || issue.status === "Resolved" || !issue.slaDueAt) return null;
  const dueMs = new Date(issue.slaDueAt).getTime();
  const diffHours = Math.round((dueMs - Date.now()) / 3600000);
  if (diffHours < 0) {
    return (
      <span className="badge status-danger" title={`SLA deadline: ${new Date(issue.slaDueAt).toLocaleString()}`}>
        <span aria-hidden="true">!</span>
        <span>Overdue {Math.abs(diffHours)}h</span>
      </span>
    );
  }
  const cls = diffHours <= 12 ? "status-pending" : "status-resolved";
  return (
    <span className={`badge ${cls}`} title={`SLA deadline: ${new Date(issue.slaDueAt).toLocaleString()}`}>
      <span aria-hidden="true">◷</span>
      <span>{diffHours}h left</span>
    </span>
  );
}

export default StatusBadge;
