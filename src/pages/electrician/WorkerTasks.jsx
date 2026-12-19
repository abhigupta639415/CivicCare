import { useEffect, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { getIssues, updateIssueStatus } from "../../api";
import { Loading, EmptyState } from "../../components/IssueCard";
import { StatusBadge, PriorityBadge, SlaBadge } from "../../components/Badges";
import IssueDetailModal from "../../components/IssueDetailModal";

const STATUS_OPTIONS = ["Pending", "In Progress", "Resolved"];

export default function WorkerTasks({ role = "electrician", title = "My Tasks", subtitle = "" }) {
  const { user } = useAuth();
  const [issues, setIssues] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");

  async function refresh() {
    setError("");
    try {
      const all = await getIssues({ assignedTo: "me" });
      setIssues(all.filter((i) => i.status !== "Resolved"));
    } catch (err) {
      setError(err.message);
      setIssues([]);
    }
  }

  useEffect(() => { refresh(); }, [user.id]);

  async function handleUpdateStatus(id, newStatus, note, extras) {
    await updateIssueStatus(id, newStatus, note, extras);
    await refresh();
    setSelected(null);
  }

  return (
    <DashboardLayout title={title} subtitle={subtitle || "Active jobs assigned to you"}>
      {error && <div className="error-banner" role="alert">{error}</div>}
      {!issues ? (
        <Loading />
      ) : issues.length === 0 ? (
        <EmptyState icon="🎉" text="No active tasks right now. Great job!" />
      ) : (
        <div className="panel" style={{ padding: 0 }}>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr><th>ID</th><th>Issue</th><th>Location</th><th>Priority</th><th>SLA</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {issues.map((i) => (
                  <tr key={i.id}>
                    <td>{i.id}</td>
                    <td>{i.title}</td>
                    <td>{typeof i.location === "string" ? i.location : i.location?.address || i.locationText}</td>
                    <td><PriorityBadge priority={i.priority} /></td>
                    <td><SlaBadge issue={i} /></td>
                    <td><StatusBadge status={i.status} /></td>
                    <td><button className="btn btn-outline btn-sm" onClick={() => setSelected(i)}>Open</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selected && (
        <IssueDetailModal
          issue={selected}
          currentUser={user}
          onClose={() => setSelected(null)}
          statusOptions={STATUS_OPTIONS}
          onUpdateStatus={handleUpdateStatus}
        />
      )}
    </DashboardLayout>
  );
}
