import { useEffect, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { getIssues, getWorkers, assignIssue } from "../../api";
import { Loading, EmptyState } from "../../components/IssueCard";
import { PriorityBadge, SlaBadge } from "../../components/Badges";
import IssueDetailModal from "../../components/IssueDetailModal";

export default function AssignDepartments() {
  const { user } = useAuth();
  const [issues, setIssues] = useState(null);
  const [workers, setWorkers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");

  async function refresh() {
    setError("");
    try {
      const [all, w] = await Promise.all([getIssues({ status: "Pending" }), getWorkers()]);
      setIssues(all);
      setWorkers(w);
    } catch (err) {
      setError(err.message);
      setIssues([]);
    }
  }

  useEffect(() => { refresh(); }, []);

  async function handleAssign(id, workerId) {
    await assignIssue(id, workerId);
    await refresh();
    setSelected(null);
  }

  return (
    <DashboardLayout title="Assign to Departments" subtitle="Route unassigned complaints to the right field staff">
      {error && <div className="error-banner" role="alert">{error}</div>}
      {!issues ? (
        <Loading />
      ) : issues.length === 0 ? (
        <EmptyState icon="✅" text="No pending complaints — everything is assigned!" />
      ) : (
        <div className="issue-grid">
          {issues.map((issue) => (
            <div key={issue.id} className="issue-card">
              <img src={issue.images?.[0] || issue.image} alt={issue.title} />
              <div className="body">
                <h4>{issue.title}</h4>
                <div className="loc">📍 {typeof issue.location === "string" ? issue.location : issue.location?.address || issue.locationText}</div>
                <p className="desc">{issue.department} Department</p>
                <div className="meta-row">
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <PriorityBadge priority={issue.priority} />
                    <SlaBadge issue={issue} />
                  </div>
                  <span>{issue.id}</span>
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => setSelected(issue)}>
                  Assign Worker
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <IssueDetailModal
          issue={selected}
          currentUser={user}
          isAdmin
          onClose={() => setSelected(null)}
          assignableWorkers={workers.filter((w) =>
            selected.department === "Electrical" ? w.role === "electrician" : true
          )}
          onAssign={handleAssign}
        />
      )}
    </DashboardLayout>
  );
}
