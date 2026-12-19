import { useEffect, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { DEPARTMENTS, assignIssue, flagIssue, getIssues, getWorkers, mergeIssues, updateIssueStatus } from "../../api";
import { Loading, EmptyState } from "../../components/IssueCard";
import { StatusBadge, PriorityBadge, SlaBadge } from "../../components/Badges";
import IssueDetailModal from "../../components/IssueDetailModal";

const STATUS_OPTIONS = ["Pending", "In Progress", "Resolved"];

export default function AllComplaints() {
  const { user } = useAuth();
  const [issues, setIssues] = useState(null);
  const [workers, setWorkers] = useState([]);
  const [dept, setDept] = useState("All");
  const [status, setStatus] = useState("All");
  const [onlyOverdue, setOnlyOverdue] = useState(false);
  const [showHidden, setShowHidden] = useState(false);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");

  async function refresh() {
    setError("");
    try {
      const [all, w] = await Promise.all([
        getIssues({ includeHidden: showHidden ? "true" : undefined }),
        getWorkers().catch(() => []),
      ]);
      setIssues(all);
      setWorkers(w);
    } catch (err) {
      setError(err.message);
      setIssues([]);
    }
  }

  useEffect(() => { refresh(); }, [showHidden]);

  async function handleUpdateStatus(id, newStatus, note, extras) {
    await updateIssueStatus(id, newStatus, note, extras);
    await refresh();
    setSelected(null);
  }

  async function handleAssign(id, workerId) {
    await assignIssue(id, workerId);
    await refresh();
    setSelected(null);
  }

  async function handleFlag(id, payload) {
    await flagIssue(id, payload);
    await refresh();
    setSelected(null);
  }

  async function handleMerge(primaryId, duplicateId) {
    await mergeIssues(primaryId, duplicateId);
    await refresh();
    setSelected(null);
  }

  const filtered = issues
    ? issues.filter((i) => {
        if (dept !== "All" && i.department !== dept) return false;
        if (status !== "All" && i.status !== status) return false;
        if (onlyOverdue && !i.isOverdue) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          const hit =
            i.title?.toLowerCase().includes(q) ||
            i.id?.toLowerCase().includes(q) ||
            (typeof i.location === "string" ? i.location : i.location?.address || "").toLowerCase().includes(q);
          if (!hit) return false;
        }
        return true;
      })
    : [];

  return (
    <DashboardLayout title="All Complaints" subtitle="Monitor, filter, assign, moderate, and resolve complaints across departments">
      {error && <div className="error-banner" role="alert">{error}</div>}
      {!issues ? (
        <Loading />
      ) : (
        <>
          <div className="filters-row">
            <input
              type="search"
              placeholder="Search ID, title, or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ minWidth: 210 }}
            />
            <select value={dept} onChange={(e) => setDept(e.target.value)}>
              <option value="All">All Departments</option>
              {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="All">All Statuses</option>
              {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <label className="filter-check">
              <input type="checkbox" checked={onlyOverdue} onChange={(e) => setOnlyOverdue(e.target.checked)} />
              Overdue SLA only
            </label>
            <label className="filter-check">
              <input type="checkbox" checked={showHidden} onChange={(e) => setShowHidden(e.target.checked)} />
              Show hidden/spam
            </label>
          </div>

          {filtered.length === 0 ? (
            <EmptyState text="No complaints match these filters." />
          ) : (
            <div className="panel" style={{ padding: 0 }}>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID</th><th>Title</th><th>Department</th><th>Priority</th><th>SLA</th><th>Status</th>
                      <th>Votes</th><th>Assigned To</th><th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((i) => (
                      <tr key={i.id} style={i.isHidden ? { opacity: 0.55 } : undefined}>
                        <td>{i.id}</td>
                        <td>
                          {i.title}
                          {i.isHidden && <span className="badge badge-overdue" style={{ marginLeft: 6 }}>Hidden</span>}
                        </td>
                        <td>{i.department}</td>
                        <td><PriorityBadge priority={i.priority} /></td>
                        <td><SlaBadge issue={i} /></td>
                        <td><StatusBadge status={i.status} /></td>
                        <td>▲ {i.upvoteCount ?? i.upvotes?.length ?? 0}</td>
                        <td>{i.assignedTo || "—"}</td>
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
          currentUser={user}
          isAdmin
          onClose={() => setSelected(null)}
          statusOptions={STATUS_OPTIONS}
          onUpdateStatus={handleUpdateStatus}
          assignableWorkers={workers}
          onAssign={handleAssign}
          onFlag={handleFlag}
          onMerge={handleMerge}
        />
      )}
    </DashboardLayout>
  );
}
