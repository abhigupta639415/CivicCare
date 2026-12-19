import { useEffect, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import { getIssues, getWorkers, assignIssue } from "../../api";
import { Loading, EmptyState } from "../../components/IssueCard";
import { PriorityBadge } from "../../components/Badges";
import IssueDetailModal from "../../components/IssueDetailModal";

export default function AssignDepartments() {
  const [issues, setIssues] = useState(null);
  const [workers, setWorkers] = useState([]);
  const [selected, setSelected] = useState(null);

  async function refresh() {
    const [all, w] = await Promise.all([getIssues({ status: "Pending" }), getWorkers()]);
    setIssues(all);
    setWorkers(w);
  }

  useEffect(() => { refresh(); }, []);

  async function handleAssign(id, workerName) {
    await assignIssue(id, workerName);
    await refresh();
    setSelected(null);
  }

  return (
    <DashboardLayout title="Assign to Departments" subtitle="Route unassigned complaints to the right field staff">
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
                  <PriorityBadge priority={issue.priority} />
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
