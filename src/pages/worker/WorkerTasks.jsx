import { useTranslation } from "react-i18next";
import { AnimatePresence } from "motion/react";
import { useAuth } from "../../context/AuthContext";
import { getIssues, updateIssueStatus } from "../../api";
import useIssues from "../../hooks/useIssues";
import useSelectedIssue from "../../hooks/useSelectedIssue";
import DataTable from "../../components/DataTable";
import IssueSheet from "../../components/IssueSheet";
import Page from "../../components/Page";
import complaintColumns from "../../components/complaintColumns";
import { EmptyState, LoadError, Loading } from "../../components/States";
import { byDeadline, getAddress } from "../../utils/journey";

const fetchTasks = async () => {
  const mine = await getIssues({ assignedTo: "me" });
  return mine.filter((issue) => issue.status !== "Resolved").sort(byDeadline);
};

/** Open work for an electrician or a field worker, with whatever is due first at the top. */
export default function WorkerTasks() {
  const translation = useTranslation();
  const { t } = translation;
  const { user } = useAuth();
  const { issues, error, refresh } = useIssues(fetchTasks);
  const { selected, open, close } = useSelectedIssue(issues);

  async function handleUpdateStatus(id, status, note, extras) {
    await updateIssueStatus(id, status, note, { ...extras, actorName: user.name });
    await refresh();
  }

  const { title, priority, due, status } = complaintColumns(translation, {
    onOpen: open,
    sub: (issue) => [issue.id, getAddress(issue)].filter(Boolean).join(", "),
  });
  const action = {
    key: "action",
    header: t("work.action"),
    className: "table__action",
    render: (issue) => (
      <button type="button" className="btn btn-outline btn-sm" onClick={() => open(issue)} aria-label={`${t("work.open")}: ${issue.title}`}>
        {t("work.open")}
      </button>
    ),
  };

  return (
    <Page isHome title={t("nav.myTasks")} subtitle={issues ? t("tasks.count", { count: issues.length }) : t(`tasks.${user.role}`)}>
      {error && <LoadError message={error} onRetry={refresh} />}
      {!issues && !error && <Loading />}
      {issues?.length === 0 && <EmptyState title={t("tasks.emptyTitle")} text={t("tasks.emptyText")} />}
      {issues?.length > 0 && (
        <div className="panel">
          <DataTable columns={[title, priority, due, status, action]} rows={issues} caption={t("nav.myTasks")} />
        </div>
      )}
      <AnimatePresence>
        {selected && (
          <IssueSheet key={selected.id} issue={selected} currentUser={user} onClose={close} onUpdateStatus={handleUpdateStatus} />
        )}
      </AnimatePresence>
    </Page>
  );
}
