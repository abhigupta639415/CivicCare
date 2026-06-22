import { useEffect, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import { getDashboardStats, getIssues } from "../../api/mockApi";
import { Loading } from "../../components/IssueCard";
import { StatusBadge, PriorityBadge } from "../../components/Badges";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";

const COLORS = ["#2563eb", "#0ea5e9", "#f59e0b", "#16a34a", "#dc2626", "#8b5cf6"];

export default function MunicipalOverview() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState(null);

  useEffect(() => {
    getDashboardStats().then(setStats);
    getIssues().then((all) => setRecent(all.slice(0, 5)));
  }, []);

  return (
    <DashboardLayout title="Municipal Overview" subtitle="City-wide complaint monitoring and analytics">
      {!stats ? (
        <Loading />
      ) : (
        <>
          <div className="stat-grid">
            <div className="stat-card"><div className="label">Total Complaints</div><div className="value">{stats.total}</div></div>
            <div className="stat-card pending"><div className="label">Pending</div><div className="value">{stats.pending}</div></div>
            <div className="stat-card progress"><div className="label">In Progress</div><div className="value">{stats.inProgress}</div></div>
            <div className="stat-card resolved"><div className="label">Resolved</div><div className="value">{stats.resolved}</div></div>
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

          <div className="panel">
            <div className="panel-header"><h3>Recent Complaints</h3></div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr><th>ID</th><th>Title</th><th>Department</th><th>Priority</th><th>Status</th><th>Reported By</th></tr>
                </thead>
                <tbody>
                  {recent?.map((i) => (
                    <tr key={i.id}>
                      <td>{i.id}</td>
                      <td>{i.title}</td>
                      <td>{i.department}</td>
                      <td><PriorityBadge priority={i.priority} /></td>
                      <td><StatusBadge status={i.status} /></td>
                      <td>{i.reportedBy}</td>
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
