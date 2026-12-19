import { useEffect, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { confirmResolution, getIssues, toggleUpvote } from "../../api";
import { IssueCard, Loading, EmptyState } from "../../components/IssueCard";
import IssueDetailModal from "../../components/IssueDetailModal";

export default function MyComplaints() {
  const { user } = useAuth();
  const [issues, setIssues] = useState(null);
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");

  async function refresh() {
    setError("");
    try {
      const list = await getIssues({ reporterId: "me" });
      setIssues(list);
      if (selected) {
        const updated = list.find((i) => i.id === selected.id);
        setSelected(updated || null);
      }
    } catch (err) {
      setError(err.message);
      setIssues([]);
    }
  }

  useEffect(() => {
    refresh();
  }, [user.id]);

  async function handleConfirm(id, payload) {
    const updated = await confirmResolution(id, payload);
    setIssues((prev) => prev.map((i) => (i.id === id ? updated : i)));
    setSelected(updated);
  }

  async function handleUpvote(id) {
    const updated = await toggleUpvote(id, user.id);
    setIssues((prev) => prev.map((i) => (i.id === id ? updated : i)));
    if (selected?.id === id) setSelected(updated);
  }

  const filtered = issues ? issues.filter((i) => filter === "All" || i.status === filter) : [];

  return (
    <DashboardLayout title="My Complaints" subtitle="All issues you've reported, with live status and resolution proof">
      {error && <div className="error-banner" role="alert">{error}</div>}
      {!issues ? (
        <Loading />
      ) : (
        <>
          <div className="filters-row" role="group" aria-label="Filter complaints by status">
            {["All", "Pending", "In Progress", "Resolved"].map((s) => (
              <button
                type="button"
                key={s}
                className={`btn btn-sm ${filter === s ? "btn-primary" : "btn-outline"}`}
                style={{ width: "auto" }}
                aria-pressed={filter === s}
                onClick={() => setFilter(s)}
              >
                {s}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <EmptyState text="No complaints match this filter." />
          ) : (
            <div className="issue-grid">
              {filtered.map((issue) => (
                <IssueCard
                  key={issue.id}
                  issue={issue}
                  currentUserId={user.id}
                  onUpvote={handleUpvote}
                  onClick={() => setSelected(issue)}
                />
              ))}
            </div>
          )}
        </>
      )}

      {selected && (
        <IssueDetailModal
          issue={selected}
          currentUser={user}
          onClose={() => setSelected(null)}
          onConfirm={handleConfirm}
          onUpvote={handleUpvote}
        />
      )}
    </DashboardLayout>
  );
}
