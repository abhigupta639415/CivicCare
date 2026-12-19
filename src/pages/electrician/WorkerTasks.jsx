import { useEffect, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import DataTable from "../../components/DataTable";
import { useAuth } from "../../context/AuthContext";
import { getIssues, updateIssueStatus } from "../../api";
import { Loading } from "../../components/IssueCard";
import { StatusBadge, PriorityBadge, SlaBadge } from "../../components/Badges";
import IssueDetailModal from "../../components/IssueDetailModal";

const STATUS_OPTIONS = ["Pending", "In Progress", "Resolved"];

export default function WorkerTasks({ title = "My Tasks", subtitle = "" }) {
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

  const columns = [
    { key: "id", header: "ID" },
    { key: "title", header: "Issue" },
    { key: "location", header: "Location", render: (i) => (typeof i.location === "string" ? i.location : i.location?.address || i.locationText) },
    { key: "priority", header: "Priority", render: (i) => <PriorityBadge priority={i.priority} /> },
    { key: "sla", header: "SLA", render: (i) => <SlaBadge issue={i} /> },
    { key: "status", header: "Status", render: (i) => <StatusBadge status={i.status} /> },
    {
      key: "action",
      header: "Action",
      render: (i) => (
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelected(i)}>
          Open
        </button>
      ),
    },
  ];

  return (
    <DashboardLayout title={title} subtitle={subtitle || "Active jobs assigned to you"}>
      {error && <div className="error-banner" role="alert">{error}</div>}
      {!issues ? (
        <Loading />
      ) : (
        <div className="panel" style={{ padding: 0 }}>
          <DataTable
            columns={columns}
            rows={issues}
            rowKey="id"
            caption="Assigned active tasks"
            emptyText="No active tasks right now. Great job!"
          />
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
