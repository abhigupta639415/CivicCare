import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getDashboardStats, getIssues } from "../../api";
import DataTable from "../../components/DataTable";
import DepartmentBars from "../../components/DepartmentBars";
import Figures from "../../components/Figures";
import Page from "../../components/Page";
import { SlaBadge } from "../../components/Badges";
import { LoadError, Loading } from "../../components/States";
import { byDeadline } from "../../utils/journey";

const SHOWN = 5;

/** Open work that is overdue or due next, which is what this page is opened for. */
function NextUp({ issues }) {
  const { t } = useTranslation();
  const open = issues.filter((issue) => issue.status !== "Resolved").sort(byDeadline).slice(0, SHOWN);
  if (!open.length) return <p className="panel__body muted">{t("overview.nothingOpen")}</p>;
  return (
    <ul className="next-up">
      {open.map((issue) => (
        <li key={issue.id}>
          <span>
            <Link to={`/municipal/issues?issue=${encodeURIComponent(issue.id)}`}>{issue.title}</Link>
            <span className="table__sub">
              {issue.id}, {issue.assignedTo ? t("issue.with", { name: issue.assignedTo }) : t("issue.nobody")}
            </span>
          </span>
          <SlaBadge issue={issue} />
        </li>
      ))}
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
      isHome
      title={t("overview.title")}
      subtitle={t("overview.subtitle")}
      action={
        <Link to="/municipal/map" className="btn btn-outline">
          {t("nav.heatmap")}
        </Link>
      }
    >
      {error && <LoadError message={error} onRetry={load} />}
      {!data && !error && <Loading />}
      {stats && (
        <div className="stack">
          <section className="panel" aria-labelledby="figures">
            <div className="panel__head">
              <h2 id="figures">{t("home.figures")}</h2>
            </div>
            <Figures counts={{ ...stats, overdue: stats.overdue || 0 }} />
          </section>
          <div className="overview">
            <section className="panel" aria-labelledby="next-up">
              <div className="panel__head">
                <h2 id="next-up">{t("overview.nextUp")}</h2>
                <Link to="/municipal/issues">{t("common.viewAll")}</Link>
              </div>
              <NextUp issues={data.issues} />
            </section>
            <section className="panel" aria-labelledby="by-department">
              <div className="panel__head">
                <h2 id="by-department">{t("overview.byDepartment")}</h2>
              </div>
              <div className="panel__body">
                <DepartmentBars rows={stats.leaderboard || []} />
              </div>
            </section>
          </div>
          <section className="panel" aria-labelledby="performance">
            <div className="panel__head">
              <h2 id="performance">{t("overview.performance")}</h2>
            </div>
            <DataTable columns={columns} rows={stats.leaderboard || []} rowKey="department" caption={t("overview.performance")} />
          </section>
        </div>
      )}
    </Page>
  );
}
