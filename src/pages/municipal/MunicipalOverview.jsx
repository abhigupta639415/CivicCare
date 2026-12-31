import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { CheckCircle2, ClipboardList, Hourglass, TimerOff, Wrench } from "lucide-react";
import { getDashboardStats, getIssues } from "../../api";
import DataTable from "../../components/DataTable";
import DepartmentBars from "../../components/DepartmentBars";
import Milestone, { MilestoneRow } from "../../components/Milestone";
import Page from "../../components/Page";
import { LoadError, Loading } from "../../components/States";
import { byDeadline, getDeadline } from "../../utils/journey";
import { urgencyColor } from "../../utils/categories";

const SHOWN = 5;

/** Open work that is late or due next, which is what this page is opened for. */
function NextUp({ issues }) {
  const { t } = useTranslation();
  const open = issues.filter((issue) => issue.status !== "Resolved").sort(byDeadline).slice(0, SHOWN);
  if (!open.length) return <p className="muted">{t("overview.nothingOpen")}</p>;
  return (
    <ul className="next-up">
      {open.map((issue) => {
        const deadline = getDeadline(issue);
        return (
          <li key={issue.id}>
            <Milestone
              size="sm"
              color={deadline?.isLate ? "var(--pin-high)" : urgencyColor(issue)}
              value={deadline?.value ?? "?"}
              className="next-up__stone"
            />
            <span>
              <Link to={`/municipal/issues?issue=${encodeURIComponent(issue.id)}`}>{issue.title}</Link>
              <span className="muted small">
                {deadline && t(`sla.${deadline.isLate ? "late" : "left"}.${deadline.unit}`, { count: deadline.value })}
                {". "}
                {issue.assignedTo ? t("journey.nowWith", { name: issue.assignedTo }) : t("issue.nobody")}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export default function MunicipalOverview() {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setError("");
    Promise.all([getDashboardStats(), getIssues()])
      .then(([stats, issues]) => setData({ stats, issues }))
      .catch((err) => setError(err.message));
  }, []);

  useEffect(load, [load]);

  const hours = (value) => (value ? t("overview.hours", { count: value }) : t("overview.none"));
  const columns = [
    { key: "department", header: t("issue.department"), isLead: true, render: (row) => <span className="table__title">{t(`department.${row.department}`, row.department)}</span> },
    { key: "total", header: t("overview.total"), isNumber: true },
    { key: "resolved", header: t("chart.resolved"), isNumber: true },
    { key: "overdueCount", header: t("chart.overdue"), isNumber: true },
    { key: "resolutionRate", header: t("overview.rate"), isNumber: true, render: (row) => (row.total ? `${row.resolutionRate}%` : t("overview.none")) },
    { key: "avgResolutionHours", header: t("overview.average"), isNumber: true, render: (row) => hours(row.avgResolutionHours) },
    { key: "reopenRate", header: t("overview.reopened"), isNumber: true, render: (row) => (row.total ? `${row.reopenRate}%` : t("overview.none")) },
    { key: "avgRating", header: t("overview.rating"), isNumber: true, render: (row) => (row.avgRating ? `${row.avgRating} / 5` : t("overview.none")) },
  ];

  const stats = data?.stats;

  return (
    <Page
      title={t("overview.title")}
      subtitle={t("overview.subtitle")}
      action={
        <Link to="/municipal/map" className="btn btn-outline">
          {t("nav.heatmap")}
        </Link>
      }
    >
      {error && <LoadError message={error} onRetry={load} />}
      {!data && !error && <Loading shape="rows" />}
      {stats && (
        <>
          <MilestoneRow
            label={t("home.figures")}
            items={[
              { label: t("stats.totalComplaints"), value: stats.total, color: "var(--pin-total)", icon: ClipboardList },
              { label: t("status.Pending"), value: stats.pending, color: "var(--pin-medium)", icon: Hourglass },
              { label: t("status.In Progress"), value: stats.inProgress, color: "var(--pin-progress)", icon: Wrench },
              { label: t("status.Resolved"), value: stats.resolved, color: "var(--pin-fixed)", icon: CheckCircle2 },
              { label: t("stats.overdue"), value: stats.overdue || 0, color: "var(--pin-high)", icon: TimerOff },
            ]}
          />
          <div className="overview">
            <section className="panel panel--pad" aria-labelledby="next-up">
              <div className="section-head">
                <h2 id="next-up">{t("overview.nextUp")}</h2>
                <Link to="/municipal/issues">{t("common.viewAll")}</Link>
              </div>
              <NextUp issues={data.issues} />
            </section>
            <section className="panel panel--pad" aria-labelledby="by-department">
              <div className="section-head">
                <h2 id="by-department">{t("overview.byDepartment")}</h2>
              </div>
              <DepartmentBars rows={stats.leaderboard || []} />
            </section>
          </div>
          <section className="panel" aria-labelledby="performance">
            <div className="section-head panel--pad" style={{ marginBottom: 0 }}>
              <h2 id="performance">{t("overview.performance")}</h2>
            </div>
            <DataTable columns={columns} rows={stats.leaderboard || []} rowKey="department" caption={t("overview.performance")} />
          </section>
        </>
      )}
    </Page>
  );
}
