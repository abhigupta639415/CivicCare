import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import DashboardLayout from "../../components/DashboardLayout";
import StatCard from "../../components/StatCard";
import { useAuth } from "../../context/AuthContext";
import { confirmResolution, getIssues, toggleUpvote } from "../../api";
import { IssueCard, Loading, EmptyState } from "../../components/IssueCard";
import IssueDetailModal from "../../components/IssueDetailModal";

export default function CitizenDashboard() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [issues, setIssues] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getIssues({ reporterId: "me" })
      .then(setIssues)
      .catch((err) => {
        setError(err.message);
        setIssues([]);
      });
  }, [user.id]);

  async function handleUpvote(id) {
    const updated = await toggleUpvote(id, user.id);
    setIssues((prev) => prev.map((i) => (i.id === id ? updated : i)));
    if (selected?.id === id) setSelected(updated);
  }

  async function handleConfirm(id, payload) {
    const updated = await confirmResolution(id, payload);
    setIssues((prev) => prev.map((i) => (i.id === id ? updated : i)));
    setSelected(updated);
  }

  const counts = issues
    ? {
        total: issues.length,
        pending: issues.filter((i) => i.status === "Pending").length,
        progress: issues.filter((i) => i.status === "In Progress" || i.status === "Assigned").length,
        resolved: issues.filter((i) => i.status === "Resolved").length,
      }
    : null;

  return (
    <DashboardLayout
      title={`Welcome, ${user.name.split(" ")[0]}`}
      subtitle="Track issues you have reported in your ward and verify resolutions"
    >
      {error && <div className="error-banner" role="alert">{error}</div>}
      {!counts ? (
        <Loading />
      ) : (
        <>
          <div className="stat-grid">
            <StatCard label={t("stats.totalReported")} value={counts.total} />
            <StatCard label={t("stats.pending")} value={counts.pending} variant="pending" />
            <StatCard label={t("stats.inProgress")} value={counts.progress} variant="progress" />
            <StatCard label={t("stats.resolved")} value={counts.resolved} variant="resolved" />
          </div>

          <section className="panel" aria-labelledby="quick-actions-h">
            <div className="panel-header">
              <h2 id="quick-actions-h">{t("common.quickActions")}</h2>
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link to="/citizen/report" className="btn btn-primary" style={{ width: "auto" }}>
                {t("nav.reportIssue")}
              </Link>
              <Link to="/citizen/complaints" className="btn btn-outline">
                {t("nav.myComplaints")}
              </Link>
              <Link to="/citizen/map" className="btn btn-outline">
                {t("nav.publicMap")}
              </Link>
            </div>
          </section>

          <section aria-labelledby="recent-reports-h">
            <div className="panel-header">
              <h2 id="recent-reports-h">{t("common.recentReports")}</h2>
              <Link to="/citizen/complaints" style={{ fontSize: "0.875rem", fontWeight: 700 }}>
                {t("common.viewAll")} →
              </Link>
            </div>
            {issues.length === 0 ? (
              <EmptyState icon="□" text="You haven't reported any issues yet." />
            ) : (
              <div className="issue-grid">
                {issues.slice(0, 3).map((issue) => (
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
          </section>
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
