import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence } from "motion/react";
import { useAuth } from "../../context/AuthContext";
import { assignIssue, getIssues, getWorkers } from "../../api";
import useIssues from "../../hooks/useIssues";
import useSelectedIssue from "../../hooks/useSelectedIssue";
import DataTable from "../../components/DataTable";
import IssueSheet, { WorkerPicker } from "../../components/IssueSheet";
import Page from "../../components/Page";
import complaintColumns from "../../components/complaintColumns";
import { EmptyState, LoadError, Loading } from "../../components/States";
import { byDeadline } from "../../utils/journey";

const fetchPending = () => getIssues({ status: "Pending" });

const canDo = (worker, issue) => (issue.department === "Electrical") === (worker.role === "electrician");

export default function AssignDepartments() {
  const translation = useTranslation();
  const { t } = translation;
  const { user } = useAuth();
  const [workers, setWorkers] = useState([]);
  const { issues, error, refresh } = useIssues(fetchPending);
  const { selected, open, close } = useSelectedIssue(issues);

  useEffect(() => {
    getWorkers().then(setWorkers).catch(() => {});
  }, []);

  async function handleAssign(id, workerId) {
    await assignIssue(id, workerId);
    await refresh();
  }

  const waiting = [...(issues || [])].sort(byDeadline);
  const workersFor = (issue) => workers.filter((worker) => canDo(worker, issue));

  const { title, department, priority, due } = complaintColumns(translation, { onOpen: open });
  const worker = {
    key: "worker",
    header: t("issue.assignedTo"),
    className: "table__action",
    render: (issue) => <WorkerPicker issue={issue} workers={workersFor(issue)} onAssign={handleAssign} />,
  };

  return (
    <Page title={t("nav.assignDepartments")} subtitle={issues ? t("assign.waiting", { count: waiting.length }) : t("assign.subtitle")}>
      {error && <LoadError message={error} onRetry={refresh} />}
      {!issues && !error && <Loading />}
      {issues?.length === 0 && <EmptyState title={t("assign.emptyTitle")} text={t("assign.emptyText")} />}
      {waiting.length > 0 && (
        <div className="panel">
          <DataTable columns={[title, department, priority, due, worker]} rows={waiting} caption={t("nav.assignDepartments")} />
        </div>
      )}
      <AnimatePresence>
        {selected && (
          <IssueSheet key={selected.id} issue={selected} currentUser={user} workers={workersFor(selected)} onClose={close} onAssign={handleAssign} />
        )}
      </AnimatePresence>
    </Page>
  );
}
