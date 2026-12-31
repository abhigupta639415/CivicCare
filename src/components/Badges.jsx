import { useTranslation } from "react-i18next";
import { AlertTriangle, CheckCircle2, ChevronDown, ChevronsUp, Clock, Equal, Hourglass, TimerOff, Wrench, XCircle } from "lucide-react";
import { getDeadline } from "../utils/journey";
import { formatDate, formatDateTime } from "../utils/format";

const STATUS_META = {
  Pending: { cls: "pill-warning", Icon: Hourglass },
  Assigned: { cls: "pill-info", Icon: Wrench },
  "In Progress": { cls: "pill-info", Icon: Wrench },
  Resolved: { cls: "pill-success", Icon: CheckCircle2 },
  Rejected: { cls: "pill-danger", Icon: XCircle },
};

const PRIORITY_META = {
  Critical: { cls: "pill-critical", Icon: AlertTriangle },
  High: { cls: "pill-danger", Icon: ChevronsUp },
  Medium: { cls: "pill-warning", Icon: Equal },
  Low: { cls: "pill-neutral", Icon: ChevronDown },
};

function Badge({ meta, children, ...props }) {
  const { cls, Icon } = meta;
  return (
    <span className={`badge ${cls}`} {...props}>
      <Icon size={13} strokeWidth={2.25} aria-hidden="true" />
      <span>{children}</span>
    </span>
  );
}

export function StatusBadge({ status }) {
  const { t } = useTranslation();
  return <Badge meta={STATUS_META[status] || STATUS_META.Pending}>{t(`status.${status}`, status)}</Badge>;
}

export function PriorityBadge({ priority }) {
  const { t } = useTranslation();
  return <Badge meta={PRIORITY_META[priority] || PRIORITY_META.Medium}>{t(`priority.${priority}`, priority)}</Badge>;
}

export function SlaBadge({ issue }) {
  const { t, i18n } = useTranslation();
  const deadline = getDeadline(issue);
  if (!deadline) return null;
  const meta = deadline.isLate
    ? { cls: "pill-danger", Icon: TimerOff }
    : { cls: deadline.isSoon ? "pill-warning" : "pill-neutral", Icon: Clock };
  return (
    <Badge meta={meta} title={t("sla.due", { when: formatDateTime(issue.slaDueAt, i18n.language) })}>
      {t(`sla.${deadline.isLate ? "late" : "left"}.${deadline.unit}`, { count: deadline.value })}
    </Badge>
  );
}

const CODE_META = {
  open: { cls: "pill-info", Icon: Hourglass },
  used: { cls: "pill-success", Icon: CheckCircle2 },
  expired: { cls: "pill-neutral", Icon: TimerOff },
};

export function getCodeState({ usedAt, expiresAt }) {
  if (usedAt) return "used";
  return new Date(expiresAt) > new Date() ? "open" : "expired";
}

export function StaffCodeBadge({ item }) {
  const { t, i18n } = useTranslation();
  const state = getCodeState(item);
  const date = formatDate(state === "used" ? item.usedAt : item.expiresAt, i18n.language);
  return <Badge meta={CODE_META[state]}>{t(state === "used" && item.usedBy ? "staff.usedBy" : `staff.${state}`, { name: item.usedBy, date })}</Badge>;
}
