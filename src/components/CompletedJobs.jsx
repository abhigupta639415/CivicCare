import { useEffect, useState } from "react";
import DashboardLayout from "./DashboardLayout";
import DataTable from "./DataTable";
import { useAuth } from "../context/AuthContext";
import { getIssues } from "../api";
import { Loading } from "./IssueCard";
import { StatusBadge, PriorityBadge } from "./Badges";

export default function CompletedJobs({ title = "Completed Jobs" }) {
  const { user } = useAuth();
  const [issues, setIssues] = useState(null);

  useEffect(() => {
    getIssues({ assignedTo: "me", status: "Resolved" })
      .then(setIssues)
      .catch(() => setIssues([]));
  }, [user.id]);

  const columns = [
    { key: "id", header: "ID" },
    { key: "title", header: "Issue" },
    { key: "location", header: "Location", render: (i) => (typeof i.location === "string" ? i.location : i.location?.address || i.locationText) },
    { key: "priority", header: "Priority", render: (i) => <PriorityBadge priority={i.priority} /> },
    { key: "status", header: "Status", render: (i) => <StatusBadge status={i.status} /> },
    { key: "resolvedOn", header: "Resolved On", render: (i) => new Date(i.updatedAt).toLocaleDateString() },
  ];

  return (
    <DashboardLayout title={title} subtitle="Jobs you have successfully resolved with proof">
      {!issues ? (
        <Loading />
      ) : (
        <div className="panel" style={{ padding: 0 }}>
          <DataTable
            columns={columns}
            rows={issues}
            rowKey="id"
            caption="Completed jobs history"
            emptyText="You haven't completed any jobs yet."
          />
        </div>
      )}
    </DashboardLayout>
  );
}
