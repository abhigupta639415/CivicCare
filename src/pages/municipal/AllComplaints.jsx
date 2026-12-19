import { useEffect, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import DataTable from "../../components/DataTable";
import { useAuth } from "../../context/AuthContext";
import { DEPARTMENTS, assignIssue, flagIssue, getIssues, getWorkers, mergeIssues, updateIssueStatus } from "../../api";
import { Loading } from "../../components/IssueCard";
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

  const columns = [
    { key: "id", header: "ID" },
    {
      key: "title",
      header: "Title",
      render: (i) => (
        <span style={i.isHidden ? { opacity: 0.65 } : undefined}>
          {i.title}
          {i.isHidden && <span className="badge status-danger" style={{ marginLeft: 6 }}>Hidden</span>}
        </span>
      ),
    },
    { key: "department", header: "Department" },
    { key: "priority", header: "Priority", render: (i) => <PriorityBadge priority={i.priority} /> },
    { key: "sla", header: "SLA", render: (i) => <SlaBadge issue={i} /> },
    { key: "status", header: "Status", render: (i) => <StatusBadge status={i.status} /> },
    { key: "votes", header: "Votes", render: (i) => `▲ ${i.upvoteCount ?? i.upvotes?.length ?? 0}` },
    { key: "assignedTo", header: "Assigned To", render: (i) => i.assignedTo || "—" },
    {
      key: "actions",
      header: "Action",
      render: (i) => (
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelected(i)}>
          View
        </button>
      ),
    },
  ];

  return (
    <DashboardLayout title="All Complaints" subtitle="Monitor, filter, assign, moderate, and resolve complaints across departments">
      {error && <div className="error-banner" role="alert">{error}</div>}
      {!issues ? (
        <Loading />
      ) : (
        <>
          <div className="panel" style={{ padding: 16 }}>
            <div className="filters-row" style={{ marginBottom: 0 }}>
              <label htmlFor="admin-search" className="sr-only">Search complaints</label>
              <input
                id="admin-search"
                type="search"
                placeholder="Search ID, title, or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ minWidth: 220 }}
              />
              <label htmlFor="admin-dept" className="sr-only">Filter by department</label>
              <select id="admin-dept" value={dept} onChange={(e) => setDept(e.target.value)}>
                <option value="All">All Departments</option>
                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              <label htmlFor="admin-status" className="sr-only">Filter by status</label>
              <select id="admin-status" value={status} onChange={(e) => setStatus(e.target.value)}>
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
          </div>

          <div className="panel" style={{ padding: 0 }}>
            <DataTable
              columns={columns}
              rows={filtered}
              rowKey="id"
              caption="All municipal complaints"
              emptyText="No complaints match these filters."
            />
          </div>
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
