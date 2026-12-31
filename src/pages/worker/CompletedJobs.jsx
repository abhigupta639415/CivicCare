import { useTranslation } from "react-i18next";
import { AnimatePresence } from "motion/react";
import { useAuth } from "../../context/AuthContext";
import { getIssues } from "../../api";
import useIssues from "../../hooks/useIssues";
import useSelectedIssue from "../../hooks/useSelectedIssue";
import IssueCard from "../../components/IssueCard";
import IssueSheet from "../../components/IssueSheet";
import Page from "../../components/Page";
import { EmptyState, LoadError, Loading } from "../../components/States";

const fetchDone = () => getIssues({ assignedTo: "me", status: "Resolved" });

export default function CompletedJobs() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { issues, error, refresh } = useIssues(fetchDone);
  const { selected, open, close } = useSelectedIssue(issues);

  return (
    <Page title={t("nav.completedJobs")} subtitle={t("done.subtitle")}>
      {error && <LoadError message={error} onRetry={refresh} />}
      {!issues && !error && <Loading />}
      {issues?.length === 0 && <EmptyState title={t("done.emptyTitle")} text={t("done.emptyText")} />}
      <ul className="cards">
        {(issues || []).map((issue) => (
          <li key={issue.id}>
            <IssueCard issue={issue} onOpen={open} />
          </li>
        ))}
      </ul>
      <AnimatePresence>{selected && <IssueSheet key={selected.id} issue={selected} currentUser={user} onClose={close} />}</AnimatePresence>
    </Page>
  );
}
