import { useTranslation } from "react-i18next";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  RefreshCw,
  XCircle,
} from "lucide-react";

const STATUS_META = {
  Pending: { cls: "pill-warning", Icon: Clock },
  "In Progress": { cls: "pill-info", Icon: RefreshCw },
  Resolved: { cls: "pill-success", Icon: CheckCircle2 },
  Rejected: { cls: "pill-danger", Icon: XCircle },
  Overdue: { cls: "pill-danger", Icon: AlertCircle },
};

const PRIORITY_META = {
  Critical: { cls: "pill-critical", Icon: AlertTriangle },
  High: { cls: "pill-danger", Icon: AlertCircle },
  Medium: { cls: "pill-warning", Icon: Info },
  Low: { cls: "pill-neutral", Icon: Info },
};

export function StatusBadge({ status }) {
  const { t } = useTranslation();
  const meta = STATUS_META[status] || STATUS_META.Pending;
  const Icon = meta.Icon;
  return (
    <span className={`badge ${meta.cls}`}>
      <Icon size={13} strokeWidth={1.75} aria-hidden="true" />
      <span>{t(`status.${status}`, status)}</span>
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const { t } = useTranslation();
  const meta = PRIORITY_META[priority] || PRIORITY_META.Medium;
  const Icon = meta.Icon;
  return (
    <span className={`badge ${meta.cls}`}>
      <Icon size={13} strokeWidth={1.75} aria-hidden="true" />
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
      <span className="badge pill-danger" title={`SLA deadline: ${new Date(issue.slaDueAt).toLocaleString()}`}>
        <AlertCircle size={13} strokeWidth={1.75} aria-hidden="true" />
        <span>Overdue {Math.abs(diffHours)}h</span>
      </span>
    );
  }
  const cls = diffHours <= 12 ? "pill-warning" : "pill-success";
  return (
    <span className={`badge ${cls}`} title={`SLA deadline: ${new Date(issue.slaDueAt).toLocaleString()}`}>
      <Clock size={13} strokeWidth={1.75} aria-hidden="true" />
      <span>{diffHours}h left</span>
    </span>
  );
}

export default StatusBadge;
