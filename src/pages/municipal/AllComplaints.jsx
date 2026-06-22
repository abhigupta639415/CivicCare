import { useEffect, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import { getIssues, updateIssueStatus, DEPARTMENTS } from "../../api/mockApi";
import { Loading, EmptyState } from "../../components/IssueCard";
import { StatusBadge, PriorityBadge } from "../../components/Badges";
import IssueDetailModal from "../../components/IssueDetailModal";

const STATUS_OPTIONS = ["Pending", "Assigned", "In Progress", "Resolved"];

export default function AllComplaints() {
  const [issues, setIssues] = useState(null);
  const [dept, setDept] = useState("All");
  const [status, setStatus] = useState("All");
  const [selected, setSelected] = useState(null);

  async function refresh() {
    const all = await getIssues();
    setIssues(all);
  }

  useEffect(() => { refresh(); }, []);

  async function handleUpdateStatus(id, newStatus, note) {
    await updateIssueStatus(id, newStatus, note);
    await refresh();
    setSelected(null);
  }

  const filtered = issues
    ? issues.filter((i) => (dept === "All" || i.department === dept) && (status === "All" || i.status === status))
    : [];

  return (
    <DashboardLayout title="All Complaints" subtitle="Monitor, filter, and update complaints across departments">
      {!issues ? (
        <Loading />
      ) : (
        <>
          <div className="filters-row">
            <select value={dept} onChange={(e) => setDept(e.target.value)}>
              <option value="All">All Departments</option>
              {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="All">All Statuses</option>
              {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {filtered.length === 0 ? (
            <EmptyState text="No complaints match these filters." />
          ) : (
            <div className="panel" style={{ padding: 0 }}>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID</th><th>Title</th><th>Department</th><th>Priority</th><th>Status</th>
                      <th>Assigned To</th><th>Reported By</th><th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((i) => (
                      <tr key={i.id}>
                        <td>{i.id}</td>
                        <td>{i.title}</td>
                        <td>{i.department}</td>
                        <td><PriorityBadge priority={i.priority} /></td>
                        <td><StatusBadge status={i.status} /></td>
                        <td>{i.assignedTo || "—"}</td>
                        <td>{i.reportedBy}</td>
                        <td><button className="btn btn-outline btn-sm" onClick={() => setSelected(i)}>View</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {selected && (
        <IssueDetailModal
          issue={selected}
          onClose={() => setSelected(null)}
          statusOptions={STATUS_OPTIONS}
          onUpdateStatus={handleUpdateStatus}
        />
      )}
    </DashboardLayout>
  );
}
