import { useTranslation } from "react-i18next";
import { AnimatePresence } from "motion/react";
import { useAuth } from "../../context/AuthContext";
import { getIssues } from "../../api";
import useIssues from "../../hooks/useIssues";
import useSelectedIssue from "../../hooks/useSelectedIssue";
import DataTable from "../../components/DataTable";
import IssueSheet from "../../components/IssueSheet";
import Page from "../../components/Page";
import complaintColumns from "../../components/complaintColumns";
import { EmptyState, LoadError, Loading } from "../../components/States";
import { getJourney } from "../../utils/journey";
import { formatDate } from "../../utils/format";

const fetchDone = () => getIssues({ assignedTo: "me", status: "Resolved" });

export default function CompletedJobs() {
  const translation = useTranslation();
  const { t, i18n } = translation;
  const { user } = useAuth();
  const { issues, error, refresh } = useIssues(fetchDone);
  const { selected, open, close } = useSelectedIssue(issues);

  const { title, department } = complaintColumns(translation, { onOpen: open });
  const resolved = {
    key: "resolved",
    header: t("done.on"),
    className: "nowrap",
    render: (issue) => formatDate(getJourney(issue).steps.find(({ key }) => key === "fixed").at, i18n.language),
  };
  const answer = {
    key: "answer",
    header: t("done.answer"),
    render: ({ citizenConfirmation }) =>
      citizenConfirmation?.confirmed ? (
        t("check.stars", { count: citizenConfirmation.rating || 0 })
      ) : (
        <span className="muted">{t("done.waiting")}</span>
      ),
  };

  return (
    <Page title={t("nav.completedJobs")} subtitle={t("done.subtitle")}>
      {error && <LoadError message={error} onRetry={refresh} />}
      {!issues && !error && <Loading />}
      {issues?.length === 0 && <EmptyState title={t("done.emptyTitle")} text={t("done.emptyText")} />}
      {issues?.length > 0 && (
        <div className="panel">
          <DataTable columns={[title, department, resolved, answer]} rows={issues} caption={t("nav.completedJobs")} />
        </div>
      )}
      <AnimatePresence>{selected && <IssueSheet key={selected.id} issue={selected} currentUser={user} onClose={close} />}</AnimatePresence>
    </Page>
  );
}
