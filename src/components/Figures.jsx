import { CheckCircle2, ClipboardList, Hourglass, TimerOff, Wrench } from "lucide-react";
import { useTranslation } from "react-i18next";

const KINDS = {
  total: { tone: "total", label: "stats.totalComplaints", icon: ClipboardList },
  pending: { tone: "pending", label: "status.Pending", icon: Hourglass },
  inProgress: { tone: "progress", label: "status.In Progress", icon: Wrench },
  resolved: { tone: "resolved", label: "status.Resolved", icon: CheckCircle2 },
  overdue: { tone: "overdue", label: "stats.overdue", icon: TimerOff },
};

/** Complaints by status, in one row. `counts` may hold null while the figures are on their way. */
export default function Figures({ counts, show = ["total", "pending", "inProgress", "resolved", "overdue"] }) {
  const { t } = useTranslation();
  return (
    <dl className="figures" style={{ "--count": show.length }}>
      {show.map((key) => {
        const { tone, label, icon: Icon } = KINDS[key];
        return (
          <div key={key} data-tone={tone}>
            <span className="figures__icon" aria-hidden="true">
              <Icon size={22} strokeWidth={1.9} />
            </span>
            <dt>{t(label)}</dt>
            <dd>{counts ? counts[key] ?? 0 : "–"}</dd>
          </div>
        );
      })}
    </dl>
  );
}
