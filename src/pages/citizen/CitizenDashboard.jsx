import { useCallback } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AnimatePresence } from "motion/react";
import { CheckCircle2, ClipboardList, Hourglass, Wrench } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { confirmResolution, getIssues, toggleUpvote } from "../../api";
import useIssues from "../../hooks/useIssues";
import useSelectedIssue from "../../hooks/useSelectedIssue";
import { countByStatus, needsConfirmation } from "../../utils/journey";
import IssueCard from "../../components/IssueCard";
import IssueSheet from "../../components/IssueSheet";
import Page from "../../components/Page";
import { MilestoneRow } from "../../components/Milestone";
import { EmptyState, LoadError, Loading } from "../../components/States";

const fetchMine = () => getIssues({ reporterId: "me" });

export default function CitizenDashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { issues, error, refresh, replace } = useIssues(fetchMine);
  const { selected, open, close } = useSelectedIssue(issues);

  const handleUpvote = useCallback(async (id) => replace(await toggleUpvote(id, user.id)), [replace, user.id]);
  const handleConfirm = async (id, answer) => replace(await confirmResolution(id, answer));

  const counts = countByStatus(issues || []);
  const waiting = (issues || []).filter(needsConfirmation);
  const openCount = counts.total - counts.resolved;

  return (
    <Page
      title={t("citizenWelcome", { name: user.name.split(" ")[0] })}
      subtitle={issues ? t(openCount ? "home.open" : "home.nothingOpen", { count: openCount }) : t("citizenSubtitle")}
    >
      {error && <LoadError message={error} onRetry={refresh} />}
      {!issues && !error && <Loading />}
      {issues?.length === 0 && (
        <EmptyState title={t("home.emptyTitle")} text={t("home.emptyText")}>
          <Link to="/citizen/report" className="btn btn-signal">
            {t("nav.reportIssue")}
          </Link>
        </EmptyState>
      )}
      {issues?.length > 0 && (
        <>
          <MilestoneRow
            label={t("home.figures")}
            items={[
              { label: t("stats.totalReported"), value: counts.total, color: "var(--pin-total)", icon: ClipboardList },
              { label: t("status.Pending"), value: counts.pending, color: "var(--pin-medium)", icon: Hourglass },
              { label: t("status.In Progress"), value: counts.inProgress, color: "var(--pin-progress)", icon: Wrench },
              { label: t("status.Resolved"), value: counts.resolved, color: "var(--pin-fixed)", icon: CheckCircle2 },
            ]}
          />

          {waiting.length > 0 && (
            <div className="ask">
              <CheckCircle2 size={26} strokeWidth={2} aria-hidden="true" />
              <p>
                <strong>{t("home.askTitle", { count: waiting.length })}</strong> {waiting[0].title}
              </p>
              <button type="button" className="btn btn-primary" onClick={() => open(waiting[0])}>
                {t("home.askButton")}
              </button>
            </div>
          )}

          <section aria-labelledby="recent">
            <div className="section-head">
              <h2 id="recent">{t("common.recentReports")}</h2>
              <Link to="/citizen/complaints">{t("common.viewAll")}</Link>
            </div>
            <ul className="cards">
              {issues.slice(0, 3).map((issue) => (
                <li key={issue.id}>
                  <IssueCard issue={issue} currentUserId={user.id} onOpen={open} onUpvote={handleUpvote} />
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
      <AnimatePresence>
        {selected && (
          <IssueSheet key={selected.id} issue={selected} currentUser={user} onClose={close} onConfirm={handleConfirm} onUpvote={handleUpvote} />
        )}
      </AnimatePresence>
    </Page>
  );
}
