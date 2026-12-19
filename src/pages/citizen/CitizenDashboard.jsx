import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { getIssues } from "../../api";
import { IssueCard, Loading, EmptyState } from "../../components/IssueCard";
import IssueDetailModal from "../../components/IssueDetailModal";

export default function CitizenDashboard() {
  const { user } = useAuth();
  const [issues, setIssues] = useState(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    getIssues({ reporterId: user.id }).then(setIssues);
  }, [user.id]);

  const counts = issues
    ? {
        total: issues.length,
        pending: issues.filter((i) => i.status === "Pending").length,
        progress: issues.filter((i) => i.status === "In Progress" || i.status === "Assigned").length,
        resolved: issues.filter((i) => i.status === "Resolved").length,
      }
    : null;

  return (
    <DashboardLayout title={`Welcome, ${user.name.split(" ")[0]}`} subtitle="Track issues you've reported in your area">
      {!counts ? (
        <Loading />
      ) : (
        <>
          <div className="stat-grid">
            <div className="stat-card"><div className="label">Total Reported</div><div className="value">{counts.total}</div></div>
            <div className="stat-card pending"><div className="label">Pending</div><div className="value">{counts.pending}</div></div>
            <div className="stat-card progress"><div className="label">In Progress</div><div className="value">{counts.progress}</div></div>
            <div className="stat-card resolved"><div className="label">Resolved</div><div className="value">{counts.resolved}</div></div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <h3>Quick Actions</h3>
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link to="/citizen/report" className="btn btn-primary">📝 Report New Issue</Link>
              <Link to="/citizen/complaints" className="btn btn-outline">📋 View All My Complaints</Link>
            </div>
          </div>

          <div className="panel-header" style={{ marginTop: 6 }}>
            <h3>Recent Reports</h3>
            <Link to="/citizen/complaints" style={{ fontSize: 13, color: "#2563eb", fontWeight: 600 }}>View all →</Link>
          </div>
          {issues.length === 0 ? (
            <EmptyState icon="📭" text="You haven't reported any issues yet." />
          ) : (
            <div className="issue-grid">
              {issues.slice(0, 3).map((issue) => (
                <IssueCard key={issue.id} issue={issue} onClick={() => setSelected(issue)} />
              ))}
            </div>
          )}
        </>
      )}
      {selected && <IssueDetailModal issue={selected} onClose={() => setSelected(null)} />}
    </DashboardLayout>
  );
}
