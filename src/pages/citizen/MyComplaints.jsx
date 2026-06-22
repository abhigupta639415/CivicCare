import { useEffect, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { getIssues } from "../../api/mockApi";
import { IssueCard, Loading, EmptyState } from "../../components/IssueCard";
import IssueDetailModal from "../../components/IssueDetailModal";

export default function MyComplaints() {
  const { user } = useAuth();
  const [issues, setIssues] = useState(null);
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    getIssues({ reporterId: user.id }).then(setIssues);
  }, [user.id]);

  const filtered = issues ? issues.filter((i) => filter === "All" || i.status === filter) : [];

  return (
    <DashboardLayout title="My Complaints" subtitle="All issues you've reported, with live status">
      {!issues ? (
        <Loading />
      ) : (
        <>
          <div className="filters-row">
            {["All", "Pending", "Assigned", "In Progress", "Resolved"].map((s) => (
              <button
                key={s}
                className={`btn btn-sm ${filter === s ? "btn-primary" : "btn-outline"}`}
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
