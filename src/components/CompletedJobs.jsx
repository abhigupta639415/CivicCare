import { useEffect, useState } from "react";
import DashboardLayout from "./DashboardLayout";
import { useAuth } from "../context/AuthContext";
import { getIssues } from "../api";
import { Loading, EmptyState } from "./IssueCard";
import { StatusBadge, PriorityBadge } from "./Badges";

export default function CompletedJobs({ title = "Completed Jobs" }) {
  const { user } = useAuth();
  const [issues, setIssues] = useState(null);

  useEffect(() => {
    getIssues({ assignedTo: "me", status: "Resolved" })
      .then(setIssues)
      .catch(() => setIssues([]));
  }, [user.id]);

  return (
    <DashboardLayout title={title} subtitle="Jobs you've successfully resolved">
      {!issues ? (
        <Loading />
      ) : issues.length === 0 ? (
        <EmptyState text="You haven't completed any jobs yet." />
      ) : (
        <div className="panel" style={{ padding: 0 }}>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr><th>ID</th><th>Issue</th><th>Location</th><th>Priority</th><th>Status</th><th>Resolved On</th></tr>
              </thead>
              <tbody>
                {issues.map((i) => (
                  <tr key={i.id}>
                    <td>{i.id}</td>
                    <td>{i.title}</td>
                    <td>{typeof i.location === "string" ? i.location : i.location?.address || i.locationText}</td>
                    <td><PriorityBadge priority={i.priority} /></td>
                    <td><StatusBadge status={i.status} /></td>
                    <td>{new Date(i.updatedAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
