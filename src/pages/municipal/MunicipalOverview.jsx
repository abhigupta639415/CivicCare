import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import { getDashboardStats, getIssues } from "../../api";
import { Loading } from "../../components/IssueCard";
import { StatusBadge, PriorityBadge, SlaBadge } from "../../components/Badges";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";

const COLORS = ["#2563eb", "#0ea5e9", "#f59e0b", "#16a34a", "#dc2626", "#8b5cf6"];

export default function MunicipalOverview() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState(null);
  const [error, setError] = useState("");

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

  return (
    <DashboardLayout title="Municipal Overview" subtitle="City-wide complaint monitoring, SLA tracking, and department performance">
      {error && <div className="error-banner" role="alert">{error}</div>}
      {!stats ? (
        <Loading />
      ) : (
        <>
          <div className="stat-grid">
            <div className="stat-card"><div className="label">Total Complaints</div><div className="value">{stats.total}</div></div>
            <div className="stat-card pending"><div className="label">Pending</div><div className="value">{stats.pending}</div></div>
            <div className="stat-card progress"><div className="label">In Progress</div><div className="value">{stats.inProgress}</div></div>
            <div className="stat-card resolved"><div className="label">Resolved</div><div className="value">{stats.resolved}</div></div>
            <div className="stat-card overdue"><div className="label">SLA Overdue</div><div className="value">{stats.overdue || 0}</div></div>
          </div>

          <div className="charts-row">
            <div className="panel">
              <div className="panel-header"><h3>Complaints by Department</h3></div>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={stats.departmentChart}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="panel">
              <div className="panel-header"><h3>Issue Categories</h3></div>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={stats.categoryChart} dataKey="value" nameKey="name" outerRadius={90} label={{ fontSize: 11 }}>
                    {stats.categoryChart.map((_, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Department Accountability Leaderboard */}
          <div className="panel">
            <div className="panel-header">
              <h3>Department Leaderboard</h3>
              <Link to="/municipal/map" className="btn btn-outline btn-sm">🔥 Open Heatmap &amp; Map</Link>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Department</th>
                    <th>Total</th>
                    <th>Resolved</th>
                    <th>Resolution Rate</th>
                    <th>Avg Resolution</th>
                    <th>Reopen Rate</th>
                    <th>Overdue</th>
                    <th>Avg Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {(stats.leaderboard || []).map((row) => (
                    <tr key={row.department}>
                      <td><b>{row.department}</b></td>
                      <td>{row.total}</td>
                      <td>{row.resolved}</td>
                      <td>
                        <div className="rate-cell">
                          <div className="rate-bar">
                            <span style={{ width: `${row.resolutionRate}%` }} />
                          </div>
                          <span>{row.resolutionRate}%</span>
                        </div>
                      </td>
                      <td>{row.avgResolutionHours ? `${row.avgResolutionHours}h` : "—"}</td>
                      <td>{row.reopenRate}%</td>
                      <td>
                        {row.overdueCount > 0 ? (
                          <span className="badge badge-overdue">{row.overdueCount} overdue</span>
                        ) : (
                          <span className="badge badge-Resolved">0</span>
                        )}
                      </td>
                      <td>{row.avgRating ? `⭐ ${row.avgRating}` : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <h3>Recent Complaints</h3>
              <Link to="/municipal/issues" style={{ fontSize: 13, color: "#2563eb", fontWeight: 600 }}>Manage all →</Link>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr><th>ID</th><th>Title</th><th>Department</th><th>Priority</th><th>SLA</th><th>Status</th><th>Votes</th></tr>
                </thead>
                <tbody>
                  {recent?.map((i) => (
                    <tr key={i.id}>
                      <td>{i.id}</td>
                      <td>{i.title}</td>
                      <td>{i.department}</td>
                      <td><PriorityBadge priority={i.priority} /></td>
                      <td><SlaBadge issue={i} /></td>
                      <td><StatusBadge status={i.status} /></td>
                      <td>▲ {i.upvoteCount ?? i.upvotes?.length ?? 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
