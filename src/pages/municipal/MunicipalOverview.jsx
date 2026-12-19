import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import DashboardLayout from "../../components/DashboardLayout";
import StatCard from "../../components/StatCard";
import DataTable from "../../components/DataTable";
import { useTheme } from "../../context/ThemeContext";
import { getDashboardStats, getIssues } from "../../api";
import { Loading } from "../../components/IssueCard";
import { StatusBadge, PriorityBadge, SlaBadge } from "../../components/Badges";

function readChartTokens() {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return {
      palette: ["currentColor"],
      gridColor: "currentColor",
      axisColor: "currentColor",
      surface: "Canvas",
      border: "CanvasText",
      text: "CanvasText",
    };
  }
  const styles = getComputedStyle(document.documentElement);
  const v = (name) => styles.getPropertyValue(name).trim();
  return {
    palette: [v("--chart-1"), v("--chart-2"), v("--chart-3"), v("--chart-4"), v("--chart-5"), v("--chart-6")],
    gridColor: v("--chart-grid"),
    axisColor: v("--chart-axis"),
    surface: v("--surface"),
    border: v("--border"),
    text: v("--text"),
  };
}

export default function MunicipalOverview() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState(null);
  const [error, setError] = useState("");
  const [chartTokens, setChartTokens] = useState(readChartTokens);

  useEffect(() => {
    const id = requestAnimationFrame(() => setChartTokens(readChartTokens()));
    return () => cancelAnimationFrame(id);
  }, [theme]);

  const { palette, gridColor, axisColor, surface, border, text } = chartTokens;
  const tooltipStyle = {
    backgroundColor: surface,
    borderColor: border,
    color: text,
    borderRadius: 8,
    fontSize: 13,
  };
  const tooltipItemStyle = {
    color: text,
  };

  useEffect(() => {
    Promise.all([getDashboardStats(), getIssues()])
      .then(([s, all]) => {
        setStats(s);
        setRecent(all.slice(0, 6));
      })
      .catch((err) => {
        setError(err.message);
        setStats({ total: 0, pending: 0, inProgress: 0, resolved: 0, overdue: 0, categoryChart: [], departmentChart: [], leaderboard: [] });
        setRecent([]);
      });
  }, []);

  const leaderboardCols = [
    { key: "department", header: "Department", render: (r) => <strong>{r.department}</strong> },
    { key: "total", header: "Total" },
    { key: "resolved", header: "Resolved" },
    {
      key: "resolutionRate",
      header: "Resolution Rate",
      render: (r) => (
        <div className="rate-cell">
          <div className="rate-bar" aria-hidden="true">
            <span style={{ width: `${r.resolutionRate}%` }} />
          </div>
          <span>{r.resolutionRate}%</span>
        </div>
      ),
    },
    { key: "avgResolutionHours", header: "Avg. Resolution", render: (r) => (r.avgResolutionHours ? `${r.avgResolutionHours}h` : "—") },
    { key: "reopenRate", header: "Reopen Rate", render: (r) => `${r.reopenRate}%` },
    {
      key: "overdueCount",
      header: "Overdue",
      render: (r) =>
        r.overdueCount > 0 ? (
          <span className="badge pill-danger">{r.overdueCount} overdue</span>
        ) : (
          <span className="badge pill-success">0</span>
        ),
    },
    { key: "avgRating", header: "Avg. Rating", render: (r) => (r.avgRating ? `${r.avgRating} / 5` : "—") },
  ];

  const recentCols = [
    { key: "id", header: "ID" },
    { key: "title", header: "Title" },
    { key: "department", header: "Department" },
    { key: "priority", header: "Priority", render: (i) => <PriorityBadge priority={i.priority} /> },
    { key: "sla", header: "SLA", render: (i) => (i.status === "Resolved" ? <span className="muted-sm">—</span> : <SlaBadge issue={i} />) },
    { key: "status", header: "Status", render: (i) => <StatusBadge status={i.status} /> },
    { key: "votes", header: "Votes", render: (i) => `▲ ${i.upvoteCount ?? i.upvotes?.length ?? 0}` },
  ];

  return (
    <DashboardLayout
      title="Municipal Overview"
      subtitle="City-wide complaint monitoring, SLA compliance, and department performance"
    >
      {error && <div className="error-banner" role="alert">{error}</div>}
      {!stats ? (
        <Loading />
      ) : (
        <>
          <div className="stat-grid">
            <StatCard label={t("stats.totalComplaints")} value={stats.total} />
            <StatCard label={t("stats.pending")} value={stats.pending} variant="pending" />
            <StatCard label={t("stats.inProgress")} value={stats.inProgress} variant="progress" />
            <StatCard label={t("stats.resolved")} value={stats.resolved} variant="resolved" />
            <StatCard label={t("stats.overdue")} value={stats.overdue || 0} variant="overdue" />
          </div>

          <div className="charts-row">
            <section className="panel" aria-labelledby="dept-chart-h">
              <div className="panel-header"><h2 id="dept-chart-h">Complaints by Department</h2></div>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={stats.departmentChart}>
                  <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: axisColor }} stroke={gridColor} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: axisColor }} stroke={gridColor} />
                  <Tooltip contentStyle={tooltipStyle} itemStyle={tooltipItemStyle} labelStyle={tooltipItemStyle} />
                  <Bar dataKey="value" fill={palette[0]} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </section>

            <section className="panel" aria-labelledby="cat-chart-h">
              <div className="panel-header"><h2 id="cat-chart-h">Issue Categories</h2></div>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={stats.categoryChart}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="42%"
                    outerRadius={72}
                    label={{ fontSize: 11, fill: axisColor }}
                  >
                    {stats.categoryChart.map((_, idx) => (
                      <Cell key={idx} fill={palette[idx % palette.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} itemStyle={tooltipItemStyle} labelStyle={tooltipItemStyle} />
                  <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: 12, color: axisColor, paddingTop: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </section>
          </div>

          <section className="panel" aria-labelledby="leaderboard-h">
            <div className="panel-header">
              <h2 id="leaderboard-h">Department Leaderboard</h2>
              <Link to="/municipal/map" className="btn btn-outline btn-sm">Open Heatmap &amp; Map</Link>
            </div>
            <DataTable
              columns={leaderboardCols}
              rows={stats.leaderboard || []}
              rowKey="department"
              caption="Department performance leaderboard"
              emptyText="No department metrics yet."
            />
          </section>

          <section className="panel" aria-labelledby="recent-complaints-h">
            <div className="panel-header">
              <h2 id="recent-complaints-h">Recent Complaints</h2>
              <Link to="/municipal/issues" style={{ fontSize: "0.875rem", fontWeight: 700 }}>
                Manage all →
              </Link>
            </div>
            <DataTable
              columns={recentCols}
              rows={recent || []}
              rowKey="id"
              caption="Recent municipal complaints"
              emptyText="No complaints submitted yet."
            />
          </section>
        </>
      )}
    </DashboardLayout>
  );
}
